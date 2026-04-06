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
    # Use generic OpenAI setup 
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    
    # Setting explicitly to None will use the default OpenAI base URL 
    OPENAI_BASE_URL: str | None = os.getenv("OPENAI_BASE_URL", None)
    
    # We highly recommend gpt-4o-mini for fast, strict JSON RAG tasks
    MODEL_NAME: str = os.getenv("MODEL_NAME", "gpt-4o-mini") 
    
    # StoragePaths
    DATA_DIR: str = os.getenv("DATA_DIR", str(Path(__file__).parent.parent / "data"))
    CHROMA_DB_DIR: str = os.path.join(DATA_DIR, "chromadb")
    SQLITE_DB_PATH: str = os.path.join(DATA_DIR, "meetings.db")

settings = Settings()

# Ensure data directories exist
os.makedirs(settings.DATA_DIR, exist_ok=True)
os.makedirs(settings.CHROMA_DB_DIR, exist_ok=True)
