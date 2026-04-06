from fastapi import APIRouter
from database.sqlite import get_all_meetings, get_meeting_details, delete_meeting

router = APIRouter()

@router.get("/")
def list_meetings(session_id: str = None):
    return get_all_meetings(session_id)

@router.get("/{meeting_id}")
def meeting_details(meeting_id: str):
    return get_meeting_details(meeting_id)

@router.delete("/{meeting_id}")
def delete_meeting_route(meeting_id: str):
    delete_meeting(meeting_id)
    return {"status": "deleted"}
