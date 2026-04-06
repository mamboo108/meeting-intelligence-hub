import sqlite3
import json
from core.config import settings

def get_db():
    conn = sqlite3.connect(settings.SQLITE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Stores basic metadata of the meeting
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS meetings (
            id TEXT PRIMARY KEY,
            title TEXT,
            filename TEXT,
            date_str TEXT,
            word_count INTEGER,
            speakers_detected INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Stores extracted action items and decisions
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS extractions (
            meeting_id TEXT PRIMARY KEY,
            data JSON,
            FOREIGN KEY(meeting_id) REFERENCES meetings(id)
        )
    """)
    
    # Stores sentiment breakdown
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sentiment (
            meeting_id TEXT PRIMARY KEY,
            data JSON,
            FOREIGN KEY(meeting_id) REFERENCES meetings(id)
        data TEXT
    )
    """)
    try:
        conn.execute("ALTER TABLE meetings ADD COLUMN session_id TEXT DEFAULT 'public'")
    except sqlite3.OperationalError:
        pass # Column already exists
    conn.commit()
    conn.close()

def save_meeting(meeting_id, title, filename, date_str, word_count, speakers_detected, session_id="public"):
    conn = get_db()
    conn.execute('''
        INSERT OR REPLACE INTO meetings (id, title, filename, date_str, word_count, speakers_detected, session_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (meeting_id, title, filename, date_str, word_count, speakers_detected, session_id))
    conn.commit()
    conn.close()

def save_extraction(meeting_id, extract_dict):
    conn = get_db()
    conn.execute(
        "INSERT OR REPLACE INTO extractions (meeting_id, data) VALUES (?, ?)",
        (meeting_id, json.dumps(extract_dict))
    )
    conn.commit()
    conn.close()

def save_sentiment(meeting_id, sentiment_dict):
    conn = get_db()
    conn.execute(
        "INSERT OR REPLACE INTO sentiment (meeting_id, data) VALUES (?, ?)",
        (meeting_id, json.dumps(sentiment_dict))
    )
    conn.commit()
    conn.close()

def get_all_meetings(session_id: str = None):
    conn = get_db()
    if session_id:
        cursor = conn.execute("SELECT * FROM meetings WHERE session_id = ? ORDER BY date_str DESC", (session_id,))
    else:
        cursor = conn.execute("SELECT * FROM meetings ORDER BY date_str DESC")
        
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def get_meeting_details(meeting_id):
    conn = get_db()
    # Meeting Meta
    m_row = conn.execute("SELECT * FROM meetings WHERE id=?", (meeting_id,)).fetchone()
    if not m_row:
        return None
    
    # Extractions
    e_row = conn.execute("SELECT data FROM extractions WHERE meeting_id=?", (meeting_id,)).fetchone()
    
    # Sentiment
    s_row = conn.execute("SELECT data FROM sentiment WHERE meeting_id=?", (meeting_id,)).fetchone()
    conn.close()

    result = dict(m_row)
    result["extractions"] = json.loads(e_row["data"]) if e_row else {}
    result["sentiment"] = json.loads(s_row["data"]) if s_row else {}
    return result

def delete_meeting(meeting_id):
    conn = get_db()
    conn.execute("DELETE FROM sentiment WHERE meeting_id=?", (meeting_id,))
    conn.execute("DELETE FROM extractions WHERE meeting_id=?", (meeting_id,))
    conn.execute("DELETE FROM meetings WHERE id=?", (meeting_id,))
    conn.commit()
    conn.close()
