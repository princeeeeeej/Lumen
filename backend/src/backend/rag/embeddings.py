from sentence_transformers import SentenceTransformer

from backend.config import settings

_model = None

def get_embedding_model():
    global _model
    if _model is None:
        token = settings.hf_token or None
        _model = SentenceTransformer("BAAI/bge-large-en-v1.5", device="cpu", token=token)
    return _model

def embed_texts(texts: list[str]) -> list[list[float]]:
    model = get_embedding_model()
    embeddings = model.encode(texts, show_progress_bar=False)
    return embeddings.tolist()
