from fastapi import APIRouter
from models.schemas import ChatQuery, ChatResponse
from services.llm import answer_rag_query
from database.vector import vector_db

router = APIRouter()

@router.post("/", response_model=ChatResponse)
def query_meetings(body: ChatQuery):
    # Retrieve top 5 logical chunks
    search_results = vector_db.search(query=body.query, meeting_ids=body.meeting_context_ids, n_results=5)
    
    chunks = []
    sources = []
    
    if search_results and "documents" in search_results and search_results["documents"]:
        doc_list = search_results["documents"][0]
        meta_list = search_results["metadatas"][0]
        
        for i, text in enumerate(doc_list):
            chunks.append(text)
            sources.append({
                "meeting_id": meta_list[i].get("meeting_id") if meta_list else "unknown",
                "preview": text[:100] + "..."
            })
            
    # Send chunks to LLM
    answer = answer_rag_query(body.query, chunks)
    
    return ChatResponse(
        answer=answer,
        sources=sources
    )
