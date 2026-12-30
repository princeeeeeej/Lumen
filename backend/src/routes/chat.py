from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy import desc
from src.database import get_db
from src.models import User, Document, Message
from src.schemas import ChatRequest, ChatResponse
from src.auth import get_current_user
from src.rag.graph import build_rag_graph, run_rag_stream
from fastapi.responses import StreamingResponse
from starlette.concurrency import iterate_in_threadpool
import json


router = APIRouter(prefix="/api/chat", tags=["chat"])

_rag_app = None

def get_rag_app():
    global _rag_app
    if _rag_app is None:
        _rag_app = build_rag_graph()
    return _rag_app

@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Document).where(
        Document.id == request.document_id,
        Document.owner_id == current_user.id
    ))
    document = result.scalar_one_or_none()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    if document.status != "indexed":
        raise HTTPException(status_code=400, detail=f"Document is not ready (status: {document.status})")

    history_result = await db.execute(
        select(Message)
        .where(Message.document_id == document.id)
        .order_by(desc(Message.created_at), desc(Message.id))
        .limit(6)
    )
    history_msgs = history_result.scalars().all()
    chat_history = [{"role": m.role, "content": m.content} for m in reversed(history_msgs)]

    rag_app = get_rag_app()
    result = rag_app.invoke({
        "question": request.question,
        "document_id": document.id,
        "chat_history": chat_history
    })

    answer = result["answer"]
    sources = result.get("sources", [])

    user_msg = Message(document_id=document.id, role="user", content=request.question, sources=[])
    assistant_msg = Message(document_id=document.id, role="assistant", content=answer, sources=sources)
    db.add_all([user_msg, assistant_msg])
    await db.commit()

    return ChatResponse(answer=result["answer"], sources=result.get("sources", []))

@router.post("/stream")
async def chat_stream(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Document).where(
            Document.id == request.document_id,
            Document.owner_id == current_user.id
        )
    )
    document = result.scalar_one_or_none()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    if document.status != "indexed":
        raise HTTPException(status_code=400, detail=f"Document is not ready (status: {document.status})")

    history_result = await db.execute(
        select(Message)
        .where(Message.document_id == document.id)
        .order_by(desc(Message.created_at), desc(Message.id))
        .limit(6)
    )
    history_msgs = history_result.scalars().all()
    chat_history = [{"role": m.role, "content": m.content} for m in reversed(history_msgs)]

    async def event_generator():
        full_answer = ""
        final_sources = []

        events = run_rag_stream(request.question, document.id, chat_history=chat_history)
        async for event in iterate_in_threadpool(events):
            if event["type"] == "token":
                full_answer += event["content"]
                yield f"data: {json.dumps({'token': event['content']})}\n\n"
            elif event["type"] == "sources":
                final_sources = event["content"]
                yield f"data: {json.dumps({'sources': event['content']})}\n\n"

        user_msg = Message(document_id=document.id, role="user", content=request.question, sources=[])
        assistant_msg = Message(
            document_id=document.id,
            role="assistant",
            content=full_answer,
            sources=final_sources
        )
        db.add_all([user_msg, assistant_msg])
        await db.commit()

        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
