from groq import Groq
from src.config import settings

GROQ_MODEL = "openai/gpt-oss-20b"
_client = None

def get_llm_client():
    global _client
    if _client is None:
        _client = Groq(api_key=settings.groq_api_key, timeout=60.0, max_retries=2)
    return _client

def generate_answer(context: str, question: str, chat_history: list = None) -> str:
    from src.rag.prompts import RAG_SYSTEM_PROMPT, RAG_USER_TEMPLATE

    user_prompt = RAG_USER_TEMPLATE.format(context=context, question=question)
    client = get_llm_client()

    messages = [{"role": "system", "content": RAG_SYSTEM_PROMPT}]
    for msg in (chat_history or []):
        messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": user_prompt})

    response = client.chat.completions.create(
        messages=messages,
        model=GROQ_MODEL,
        reasoning_effort="low",
        max_tokens=1024,
        temperature=0.1
    )
    return response.choices[0].message.content


def generate_answer_stream(context: str, question: str, chat_history: list = None):
    from src.rag.prompts import RAG_SYSTEM_PROMPT, RAG_USER_TEMPLATE

    user_prompt = RAG_USER_TEMPLATE.format(context=context, question=question)
    client = get_llm_client()

    messages = [{"role": "system", "content": RAG_SYSTEM_PROMPT}]
    for msg in (chat_history or []):
        messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": user_prompt})

    stream = client.chat.completions.create(
        messages=messages,
        model=GROQ_MODEL,
        reasoning_effort="low",
        max_tokens=1024,
        temperature=0.1,
        stream=True
    )

    for chunk in stream:
        if not chunk.choices:
            continue
        content = chunk.choices[0].delta.content
        if content:
            yield content


