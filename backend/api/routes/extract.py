from fastapi import APIRouter, HTTPException, BackgroundTasks
from database.sqlite import get_meeting_details, save_extraction, save_sentiment
from services.llm import extract_action_items_and_decisions, build_sentiment_profile

router = APIRouter()

def background_extraction_job(meeting_id: str, full_text: str):
    # 1. Action Items and Decisions
    try:
        extraction = extract_action_items_and_decisions(full_text)
        save_extraction(meeting_id, extraction.model_dump())
    except Exception as e:
        print(f"Extraction failed for {meeting_id}: {e}")

    # 2. Sentiment Profile
    try:
        sentiment = build_sentiment_profile(full_text)
        save_sentiment(meeting_id, sentiment.model_dump())
    except Exception as e:
        print(f"Sentiment failed for {meeting_id}: {e}")

@router.post("/{meeting_id}/start")
def start_extraction(meeting_id: str, background_tasks: BackgroundTasks):
    """
    Triggers the LLM processing for decisions and sentiment.
    Runs in the background.
    """
    meeting = get_meeting_details(meeting_id)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
        
    # We didn't store full_text in SQLite to conserve space.
    # We would actually need to either store the raw text or reconstruct it from Chroma.
    # For simplicity, since Chroma holds the full chunks, we could merge them.
    # Or we can just read the file from disk if we stored it!
    # Wait, the prompt requires 5-minute intervals. 
    # Let me actually just pull it from vector_db or assume we saved the raw text somewhere.
    # Let's just fix this by pulling the chunks from Chroma.
    from database.vector import vector_db
    results = vector_db.collection.get(where={"meeting_id": meeting_id})
    if not results or not results["documents"]:
        raise HTTPException(status_code=400, detail="No chunks found for meeting")
    
    full_text = " ".join(results["documents"])
    
    background_tasks.add_task(background_extraction_job, meeting_id, full_text)
    return {"message": "Extraction started", "meeting_id": meeting_id}
