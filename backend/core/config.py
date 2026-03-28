import os
from pathlib import Path

# Load simplistic .env (avoiding external python-dotenv dependency if not installed)
env_path = Path(__file__).parent.parent / ".env"
if env_path.exists():
    with open(env_path, "r") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                os.environ[key.strip()] = val.strip()

class Settings:
    # Use OpenAI interface to call Grok (xAI) or OpenAI
    # Defaulting to standard openai for ease, but allows base url overrides for xAI
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_BASE_URL: str = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
    MODEL_NAME: str = os.getenv("MODEL_NAME", "gpt-4o-mini") # Example fallback: 'grok-2-latest' or 'grok-beta'
    
    # StoragePaths
    DATA_DIR: str = os.getenv("DATA_DIR", str(Path(__file__).parent.parent / "data"))
    CHROMA_DB_DIR: str = os.path.join(DATA_DIR, "chromadb")
    SQLITE_DB_PATH: str = os.path.join(DATA_DIR, "meetings.db")

settings = Settings()

# Ensure data directories exist
os.makedirs(settings.DATA_DIR, exist_ok=True)
os.makedirs(settings.CHROMA_DB_DIR, exist_ok=True)
