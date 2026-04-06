from fastapi import APIRouter, File, UploadFile, HTTPException, BackgroundTasks, Form
import sqlite3
from services.ingestion import process_transcript
from database.sqlite import save_meeting
from database.vector import vector_db

router = APIRouter()

@router.post("/")
async def upload_transcript(background_tasks: BackgroundTasks, file: UploadFile = File(...), session_id: str = Form("public")):
    if not file.filename.lower().endswith(('.txt', '.vtt')):
        raise HTTPException(status_code=400, detail="Only .txt and .vtt files are supported.")
    
    content = await file.read()
    
    # Process transcription and split
    parsed_data = process_transcript(file.filename, content)
    
    # 1. Save metadata to sqlite
    meeting_id = parsed_data["meeting_id"]
    save_meeting(
        meeting_id=meeting_id,
        title=parsed_data["filename"].replace(".vtt", "").replace(".txt", ""),
        filename=parsed_data["filename"],
        date_str=parsed_data["date_str"],
        word_count=parsed_data["word_count"],
        speakers_detected=parsed_data["speakers_detected"],
        session_id=session_id
    )
    
    # 2. Add chunks to ChromaDB
    chunks = parsed_data["chunks"]
    chunk_ids = [f"{meeting_id}_chunk_{i}" for i in range(len(chunks))]
    vector_db.add_chunks(meeting_id, chunks, chunk_ids)
    
    return {
        "message": "Upload successful",
        "meeting_id": meeting_id,
        "filename": parsed_data["filename"],
        "word_count": parsed_data["word_count"],
        "speakers_detected": parsed_data["speakers_detected"]
    }
