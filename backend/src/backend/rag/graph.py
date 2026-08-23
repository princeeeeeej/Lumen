from typing import TypedDict, Optional
from langgraph.graph import StateGraph, END
from backend.rag.embeddings import embed_texts
from backend.rag.vectorstore import query_store
from backend.rag.llm import generate_answer, get_llm_client

class RAGState(TypedDict):
    question: str
    document_id: int
    chat_history: Optional[list]
    needs_retrieval: bool
    retrieved_chunks: Optional[list]
    retrieved_metadata: Optional[list]
    context: Optional[str]
    is_relevant: bool
    answer: Optional[str]
    sources: Optional[list]

def router_node(state: RAGState) -> RAGState:
    question = state["question"].lower().strip()
    greetings = ["hi", "hello", "hey", "thanks", "thank you"]
    state["needs_retrieval"] = question not in greetings
    return state

def retrieve_node(state: RAGState) -> RAGState:
    query_vec = embed_texts([state["question"]])[0]
    results = query_store(query_vec, document_id=state["document_id"])
    state["retrieved_chunks"] = results["documents"][0] if results["documents"] else []
    state["retrieved_metadata"] = results["metadatas"][0] if results["metadatas"] else []
    state["context"] = "\n\n".join(state["retrieved_chunks"])
    return state

def grade_node(state: RAGState) -> RAGState:
    if not state["retrieved_chunks"]:
        state["is_relevant"] = False
        return state

    client = get_llm_client()
    relevant_chunks = []
    relevant_metadata = []

    for chunk, meta in zip(state["retrieved_chunks"], state["retrieved_metadata"]):
        grading_prompt = f"""Given the question and a single chunk of text, answer only "yes" or "no": is this chunk relevant to answering the question?
        Question: {state["question"]}
        Chunk: {chunk}
        Relevant (yes/no):"""

        response = client.chat.completions.create(
            messages=[{"role": "user", "content": grading_prompt}],
            model="groq/compound-mini",
            max_tokens=150
        )
        msg = response.choices[0].message
        content = (msg.content or "").strip().lower()
        reasoning = getattr(msg, "reasoning", "") or ""
        verdict = content or reasoning.lower()
        print(f"DEBUG grading verdict for chunk: '{verdict[:50]}'")

        if "yes" in verdict:
            relevant_chunks.append(chunk)
            relevant_metadata.append(meta)

    state["retrieved_chunks"] = relevant_chunks
    state["retrieved_metadata"] = relevant_metadata
    state["context"] = "\n\n".join(relevant_chunks)
    state["is_relevant"] = len(relevant_chunks) > 0
    return state

def generate_node(state: RAGState) -> RAGState:
    if not state.get("needs_retrieval", True):
        state["answer"] = "Hello! Ask me anything about your document."
        state["sources"] = []
        return state

    if not state.get("is_relevant", False):
        state["answer"] = "I couldn't find relevant information in the document to answer that."
        state["sources"] = []
        return state

    state["answer"] = generate_answer(state["context"], state["question"], chat_history=state.get("chat_history", []))
    pages = sorted(set(m["page_number"] for m in state.get("retrieved_metadata", [])))
    state["sources"] = pages
    return state

def route_after_router(state: RAGState) -> str:
    return "retrieve" if state["needs_retrieval"] else "generate"

def route_after_grade(state: RAGState) -> str:
    return "generate"

def run_rag_stream(question: str, document_id: int, chat_history: list = None):
    from backend.rag.embeddings import embed_texts
    from backend.rag.vectorstore import query_store
    from backend.rag.llm import generate_answer_stream, get_llm_client

    question_lower = question.lower().strip()
    greetings = ["hi", "hello", "hey", "thanks", "thank you"]

    if question_lower in greetings:
        yield {"type": "token", "content": "Hello! Ask me anything about your document."}
        yield {"type": "sources", "content": []}
        return

    query_vec = embed_texts([question])[0]
    results = query_store(query_vec, document_id=document_id)
    chunks = results["documents"][0] if results["documents"] else []
    metadatas = results["metadatas"][0] if results["metadatas"] else []
    context = "\n\n".join(chunks)

    if not chunks:
        yield {"type": "token", "content": "I couldn't find relevant information in the document to answer that."}
        yield {"type": "sources", "content": []}
        return

    client = get_llm_client()
    relevant_chunks = []
    relevant_metadatas = []

    for chunk, meta in zip(chunks, metadatas):
        grading_prompt = f"""Given the question and a single chunk of text, answer only "yes" or "no": is this chunk relevant to answering the question?
        Question: {question}
        Chunk: {chunk}
        Relevant (yes/no):"""

        response = client.chat.completions.create(
            messages=[{"role": "user", "content": grading_prompt}],
            model="groq/compound-mini",
            max_tokens=150
        )
        msg = response.choices[0].message
        content = (msg.content or "").strip().lower()
        reasoning = getattr(msg, "reasoning", "") or ""
        verdict = content or reasoning.lower()

        if "yes" in verdict:
            relevant_chunks.append(chunk)
            relevant_metadatas.append(meta)

    if not relevant_chunks:
        yield {"type": "token", "content": "I couldn't find relevant information in the document to answer that."}
        yield {"type": "sources", "content": []}
        return

    context = "\n\n".join(relevant_chunks)

    for token in generate_answer_stream(context, question, chat_history=chat_history or []):
        yield {"type": "token", "content": token}

    pages = sorted(set(m["page_number"] for m in relevant_metadatas))
    yield {"type": "sources", "content": pages}


def build_rag_graph():
    graph = StateGraph(RAGState)

    graph.add_node("router", router_node)
    graph.add_node("retrieve", retrieve_node)
    graph.add_node("grade", grade_node)
    graph.add_node("generate", generate_node)

    graph.set_entry_point("router")
    graph.add_conditional_edges("router", route_after_router, {
        "retrieve": "retrieve",
        "generate": "generate"
    })
    graph.add_edge("retrieve", "grade")
    graph.add_edge("grade", "generate")
    graph.add_edge("generate",END)

    return graph.compile()
