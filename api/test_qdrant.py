import os
from dotenv import load_dotenv
from qdrant_client import QdrantClient

# Load .env variables
load_dotenv()

QDRANT_URL = os.getenv("QDRANT_URL")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY")

if not QDRANT_URL:
    raise ValueError("QDRANT_URL is missing")

client = QdrantClient(
    url=QDRANT_URL,
    api_key=QDRANT_API_KEY
)

collections = client.get_collections()
print(collections)