from fastapi import APIRouter
from .routes import upload, chat, extract, meetings

api_router = APIRouter()

@api_router.get("/health")
def health_check():
    return {"status": "ok"}

api_router.include_router(upload.router, prefix="/upload", tags=["upload"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(extract.router, prefix="/extract", tags=["extract"])
api_router.include_router(meetings.router, prefix="/meetings", tags=["meetings"])
