from pydantic import BaseModel, Field
from typing import List, Optional

# --- Extraction Schemas ---

class ActionItem(BaseModel):
    who: str = Field(description="The person responsible for the action item")
    what: str = Field(description="The specific task or action to be completed")
    by_when: str = Field(description="The deadline or timeline for the action item, if discussed. If unspecified, use 'TBD'")

class Decision(BaseModel):
    decision: str = Field(description="The agreed upon decision or strategy")
    reasoning: str = Field(description="The justification or reasoning behind the decision")

class MeetingExtraction(BaseModel):
    action_items: List[ActionItem] = Field(description="List of all actionable tasks identified")
    decisions: List[Decision] = Field(description="List of key decisions made")

# --- Sentiment Schemas ---

class SpeakerSentiment(BaseModel):
    speaker: str = Field(description="Name or identifier of the speaker")
    overall_sentiment: str = Field(description="Overall vibe ('positive', 'neutral', 'negative', 'frustrated', 'enthusiastic')")
    key_concerns: List[str] = Field(description="Main concerns raised by this speaker")

class SegmentSentiment(BaseModel):
    segment_number: int = Field(description="The chronological segment of the meeting (e.g. 1 for first 5 mins, 2 for next 5 mins)")
    vibe: str = Field(description="Overall vibe tag ('consensus', 'conflict', 'uncertainty', 'productive')")
    summary: str = Field(description="A brief summary of what happened in this segment")

class MeetingSentiment(BaseModel):
    speaker_sentiments: List[SpeakerSentiment] = Field(description="Breakdown of sentiment by speaker")
    segment_sentiments: List[SegmentSentiment] = Field(description="Breakdown of the meeting's vibe over time")

# --- API Request/Response Schemas ---

class UploadResponse(BaseModel):
    meeting_id: str
    filename: str
    word_count: int
    detected_speakers: int
    date_str: str

class ChatQuery(BaseModel):
    query: str
    meeting_context_ids: Optional[List[str]] = None # Limit search to specific meetings, or all if None

class ChatResponse(BaseModel):
    answer: str
    sources: List[dict] # Information about where the citations came from
