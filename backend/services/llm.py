import json
from openai import OpenAI
from core.config import settings
from models.schemas import MeetingExtraction, MeetingSentiment

# Initialize OpenAI Client pointing securely to Groq through configs
client = OpenAI(
    api_key=settings.OPENAI_API_KEY,
    base_url=settings.OPENAI_BASE_URL if settings.OPENAI_BASE_URL else None
)

def extract_action_items_and_decisions(transcript: str) -> MeetingExtraction:
    prompt = (
        "You are an expert meeting analyst. Read the following meeting "
        "transcript and extract all action items and key decisions. "
        "Differentiate between things the team agreed on (Decisions) "
        "and specific tasks assigned to individuals (Action Items). "
        "You MUST output valid JSON matching this schema exactly:\n"
        '{"action_items": [{"who": "string", "what": "string", "by_when": "string"}], "decisions": [{"decision": "string", "reasoning": "string"}]}'
    )
    
    response = client.chat.completions.create(
        model=settings.MODEL_NAME,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": transcript}
        ],
        temperature=0.0, # Groq loves strict temperature bounds for JSON mapping
        response_format={"type": "json_object"}
    )
    
    content = response.choices[0].message.content.strip()
    
    try:
        return MeetingExtraction.model_validate_json(content)
    except Exception as e:
        raise Exception(f"Failed to parse Groq JSON: {e} - Raw: {content}")


def build_sentiment_profile(transcript: str) -> MeetingSentiment:
    prompt = (
        "You are a psychological evaluator computing the 'vibe' of a meeting. "
        "Analyze the speakers and their tones. Identify areas of consensus, conflict, "
        "or frustration. For the 'vibe' field inside segment_sentiments, you MUST choose exactly ONE of these specific words: 'consensus', 'conflict', or 'uncertainty'. "
        "You MUST output valid JSON matching this schema exactly:\n"
        '{"speaker_sentiments": [{"speaker": "string", "overall_sentiment": "string", "key_concerns": ["string"]}], "segment_sentiments": [{"segment_number": 1, "vibe": "string", "summary": "string"}]}'
    )
    
    response = client.chat.completions.create(
        model=settings.MODEL_NAME,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": transcript}
        ],
        temperature=0.0,
        response_format={"type": "json_object"}
    )
    
    content = response.choices[0].message.content.strip()
    
    try:
        return MeetingSentiment.model_validate_json(content)
    except Exception as e:
        raise Exception(f"Failed to parse Groq JSON: {e} - Raw: {content}")


def answer_rag_query(query: str, context_chunks: list[str]) -> str:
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
        ],
        temperature=0.2
    )
    
    return response.choices[0].message.content
