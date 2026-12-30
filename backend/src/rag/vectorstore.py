import chromadb
from chromadb.config import Settings as ChromaSettings

_client = None

def get_chroma_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(path="data/chroma")
    return _client

def get_or_create_collection(name: str = "documents"):
    client = get_chroma_client()
    return client.get_or_create_collection(name=name)

def add_chunks_to_store(
        document_id: int,
        chunks: list[dict],
        embeddings: list[list[float]]
):
    collection = get_or_create_collection()

    ids = [f"{document_id}_chunk{i}" for i in range(len(chunks))]
    documents = [c["text"] for c in chunks]
    metadatas = [
        {"document_id": document_id, "page_number": c["page_number"]}
        for c in chunks
    ]

    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=documents,
        metadatas=metadatas
    )

def query_store(query_embeddings: list[float], document_id: int = None, top_k: int = 7, distance_threshold: float = 1.4):
    collection = get_or_create_collection()

    where_filter = {"document_id": document_id} if document_id else None

    results = collection.query(
        query_embeddings=[query_embeddings],
        n_results = top_k,
        where = where_filter,
        include=["documents", "metadatas", "distances"]
    )
    
    if results["distances"] and results["distances"][0]:
        filtered = [(doc, meta, dist) 
                    for doc, meta, dist in zip( results["documents"][0], results["metadatas"][0], results["distances"][0])
                    if dist < distance_threshold]

        if filtered:
            docs, metas, dists = zip(*filtered)
            results["documents"] = [list(docs)]
            results["metadatas"] = [list(metas)]
            results["distances"] = [list(dists)]
        else:
            results["documents"] = [[]]
            results["metadatas"] = [[]]
            results["distances"] = [[]]

    return results
