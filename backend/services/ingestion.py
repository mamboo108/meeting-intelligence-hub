from typing import List, Dict, Any
import re
from datetime import datetime
import uuid

def parse_vtt(content: str) -> Dict[str, Any]:
    """Parse WebVTT and extract lines, speaker count, and clean text."""
    
    # Remove WEBVTT header, timestamps, and metadata
    lines = content.split('\n')
    clean_lines = []
    speakers = set()
    
    # Basic logic to remove timestamps like 00:00:00.000 --> 00:00:02.000
    timestamp_pattern = re.compile(r'\d{2}:\d{2}:\d{2}\.\d{3} --> \d{2}:\d{2}:\d{2}\.\d{3}')
    
    # A simple assumption: `<v Speaker Name>Text` is common in generated WebVTTs
    speaker_pattern = re.compile(r'<v\s+([^>]+)>(.*)')
    
    for line in lines:
        if not line.strip() or timestamp_pattern.match(line) or line.startswith("WEBVTT"):
            continue
            
        match = speaker_pattern.match(line)
        if match:
            speaker = match.group(1).strip()
            text = match.group(2).strip()
            speakers.add(speaker)
            clean_lines.append(f"{speaker}: {text}")
        else:
            # If no explicit speaker tag, just append the line
            clean_lines.append(line.strip())
            
    full_text = " ".join(clean_lines)
    words = full_text.split()
    
    return {
        "text": full_text,
        "clean_lines": clean_lines,
        "speakers": list(speakers),
        "word_count": len(words)
    }

def parse_txt(content: str) -> Dict[str, Any]:
    """Parse standard text transcript."""
    # Try to detect speakers via common format 'Speaker Name: Text'
    speaker_pattern = re.compile(r'^([A-Za-z\s]+):\s*(.*)')
    
    speakers = set()
    lines = content.split('\n')
    clean_lines = []
    
    for line in lines:
        match = speaker_pattern.match(line.strip())
        if match:
            speakers.add(match.group(1).strip())
        clean_lines.append(line.strip())

    full_text = " ".join(clean_lines)
    words = full_text.split()
    
    return {
        "text": full_text,
        "clean_lines": clean_lines,
        "speakers": list(speakers),
        "word_count": len(words)
    }

def chunk_text(text: str, chunk_size: int = 1500, overlap: int = 200) -> List[str]:
    """Break large text into overlapping chunks."""
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i : i + chunk_size])
        chunks.append(chunk)
    return chunks

def process_transcript(filename: str, content: bytes) -> Dict[str, Any]:
    text_content = content.decode('utf-8', errors='ignore')
    
    # Identify format
    if filename.lower().endswith('.vtt'):
        parsed = parse_vtt(text_content)
    else:
        parsed = parse_txt(text_content)
        
    date_str = datetime.now().strftime("%Y-%m-%d")
    meeting_id = str(uuid.uuid4())
    
    # Create chunks for vector DB
    chunks = chunk_text(parsed["text"])
    
    return {
        "meeting_id": meeting_id,
        "filename": filename,
        "date_str": date_str,
        "word_count": parsed["word_count"],
        "speakers_detected": len(parsed["speakers"]),
        "speakers": parsed["speakers"],
        "full_text": parsed["text"],
        "chunks": chunks
    }
