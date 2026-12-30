import fitz
from langchain_text_splitters import RecursiveCharacterTextSplitter

def extract_text_by_page(filepath: str) -> list[dict]:
    doc = fitz.open(filepath)
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text()
        if text.strip():
            pages.append({"page_number": i+1, "text": text})
    doc.close()
    return pages

def chunk_text(text: str, chunk_size: int = 1000, overlap:int = 200) -> list[str]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=overlap,
        separators=["\n\n", "\n", "."," "]
    )
    return splitter.split_text(text)

def chunk_document(filepath: str, chunk_size: int = 1000, overlap: int = 200) -> list[dict]:
    pages = extract_text_by_page(filepath)
    return [
        {"text": chunk, "page_number": page["page_number"]}
        for page in pages
        for chunk in chunk_text(page["text"], chunk_size, overlap)
    ]
