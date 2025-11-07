import faiss
import numpy as np
from typing import List
from .embeddings import embed_chunks

dimension = 384
index = faiss.IndexFlatL2(dimension)
documents: List[str] = []
doc_ids: List[int] = []

def add_to_index(chunks: List[str], pdf_id: int):
    global index, documents, doc_ids
    embeddings = embed_chunks(chunks)
    index.add(embeddings)
    documents.extend(chunks)
    doc_ids.extend([pdf_id] * len(chunks))

def query_similarity(question: str, top_k: int = 5) -> List[str]:
    if index.ntotal == 0:
        return []
    q_emb = embed_chunks([question])
    distances, indices = index.search(q_emb, top_k)
    return [documents[i] for i in indices[0] if i < len(documents)]