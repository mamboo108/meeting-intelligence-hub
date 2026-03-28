import os
from openai import OpenAI
from core.config import settings
from models.schemas import MeetingExtraction, MeetingSentiment

# Initialize OpenAI Client - Can be OpenAI or xAI / Grok depending on BASE_URL
# It falls back to standard standard OpenAI behavior effortlessly
client = OpenAI(
    api_key=settings.OPENAI_API_KEY,
    base_url=settings.OPENAI_BASE_URL
)

def extract_action_items_and_decisions(transcript: str) -> MeetingExtraction:
    """
    Parses a full transcript or chunk and extracts structured
    Decision and Action Item models.
    """
    
    prompt = (
        "You are an expert meeting analyst. Read the following meeting "
        "transcript and extract all action items and key decisions. "
        "Differentiate between things the team agreed on (Decisions) "
        "and specific tasks assigned to individuals (Action Items)."
    )
    
    response = client.beta.chat.completions.parse(
        model=settings.MODEL_NAME,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": transcript}
        ],
        response_format=MeetingExtraction
    )
    
    return response.choices[0].message.parsed


def build_sentiment_profile(transcript: str) -> MeetingSentiment:
    """
    Builds a sentiment breakdown (overall & per speaker).
    """
    
    prompt = (
        "You are a psychological evaluator computing the 'vibe' of a meeting. "
        "Analyze the speakers and their tones. Identify areas of consensus, conflict, "
        "or frustration. Output a strict JSON structure covering speaker sentiments "
        "and chronological segment vibes."
    )
    
    response = client.beta.chat.completions.parse(
        model=settings.MODEL_NAME,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": transcript}
        ],
        response_format=MeetingSentiment
    )
    
    return response.choices[0].message.parsed


def answer_rag_query(query: str, context_chunks: list[str]) -> str:
    """
    Answers a complex user question, referencing the provided context.
    """
    
    prompt = (
        "You are 'The Hub', an intelligent meeting assistant. "
        "You have been provided with chunks of meeting transcripts. "
        "Answer the user's question accurately using ONLY the context provided. "
        "If the answer is not in the context, explicitly state that you don't know."
        "\n\nContext:\n" + "\n---\n".join(context_chunks)
    )
    
    response = client.chat.completions.create(
        model=settings.MODEL_NAME,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": query}
        ]
    )
    
    return response.choices[0].message.content
