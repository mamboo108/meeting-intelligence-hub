import chromadb
from core.config import settings

class VectorDB:
    def __init__(self):
        # Initialize chroma client pointing to local storage
        self.client = chromadb.PersistentClient(path=settings.CHROMA_DB_DIR)
        
        # Get or create our main collection for meeting text chunks
        self.collection = self.client.get_or_create_collection(
            name="meetings",
            metadata={"hnsw:space": "cosine"} # Use cosine similarity
        )

    def add_chunks(self, meeting_id: str, chunks: list[str], chunk_ids: list[str], metadata: list[dict]=None):
        if not metadata:
            metadata = [{"meeting_id": meeting_id} for _ in chunks]
        else:
            for m in metadata:
                m["meeting_id"] = meeting_id

        self.collection.add(
            documents=chunks,
            ids=chunk_ids,
            metadatas=metadata
        )

    def search(self, query: str, meeting_ids: list[str] = None, n_results: int = 5):
        # Create a where clause to filter by meeting_id if provided
        where_filter = None
        if meeting_ids:
            if len(meeting_ids) == 1:
                where_filter = {"meeting_id": meeting_ids[0]}
            else:
                where_filter = {"meeting_id": {"$in": meeting_ids}}

        results = self.collection.query(
            query_texts=[query],
            n_results=n_results,
            where=where_filter
        )
        return results

# Singleton instance
vector_db = VectorDB()
