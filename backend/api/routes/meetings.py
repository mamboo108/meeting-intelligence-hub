from fastapi import APIRouter
from database.sqlite import get_all_meetings, get_meeting_details

router = APIRouter()

@router.get("/")
def list_meetings():
    return get_all_meetings()

@router.get("/{meeting_id}")
def meeting_details(meeting_id: str):
    return get_meeting_details(meeting_id)
