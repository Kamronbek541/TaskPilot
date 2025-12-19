import os
from qdrant_client import QdrantClient
import qdrant_client

# print(f"Qdrant Client Version: {qdrant_client.__version__}")

try:
    client = QdrantClient(location=":memory:")
    print("Initialized :memory: client")
    print(f"Has search? {'search' in dir(client)}")
    print(f"Methods: {[m for m in dir(client) if 'search' in m or 'query' in m]}")
    # Try calling query_points with dummy data
    try:
        from qdrant_client.models import PointStruct, VectorParams
        client.recreate_collection("test", vectors_config=VectorParams(size=4, distance="Cosine"))
        client.upsert("test", points=[PointStruct(id=1, vector=[0.1, 0.1, 0.1, 0.1], payload={"text": "hello"})])
        res = client.query_points("test", query=[0.1, 0.1, 0.1, 0.1], limit=1)
        print(f"Query Result Type: {type(res)}")
        print(f"Query Result Payload: {res.points[0].payload}")
    except Exception as e:
        print(f"Query Error: {e}")
except Exception as e:
    print(f"Error init memory: {e}")

try:
    # Try with dummy URL
    client_http = QdrantClient(url="http://localhost:6333")
    print("Initialized http client")
    print(f"Has search? {'search' in dir(client_http)}")
    print(f"Type: {type(client_http)}")
except Exception as e:
    print(f"Error init http: {e}")
