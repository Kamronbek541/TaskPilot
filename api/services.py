import os
import json
import uuid
from datetime import datetime
from typing import List, Dict, Any
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, VectorParams, Distance
from openai import OpenAI
from models import Plan, Task

# Initialize clients
QDRANT_URL = os.getenv("QDRANT_URL", ":memory:")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", None)
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

if QDRANT_URL == ":memory:":
    qdrant = QdrantClient(location=":memory:")
else:
    qdrant = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
    
if OPENAI_API_KEY:
    openai_client = OpenAI(api_key=OPENAI_API_KEY)
else:
    openai_client = None # Will rely on mock if None

COLLECTION_NAME = "user_memory"

def init_qdrant():
    try:
        qdrant.get_collection(COLLECTION_NAME)
    except Exception:
        qdrant.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(size=1536, distance=Distance.COSINE),
        )

def get_embedding(text: str) -> List[float]:
    if not openai_client or not OPENAI_API_KEY or OPENAI_API_KEY == "mock-key":
        # Return random vector for testing without key
        import random
        return [random.random() for _ in range(1536)]
    
    response = openai_client.embeddings.create(
        input=text,
        model="text-embedding-3-small"
    )
    return response.data[0].embedding

def add_memory(user_id: str, text: str, memory_type: str):
    vector = get_embedding(text)
    point = PointStruct(
        id=str(uuid.uuid4()),
        vector=vector,
        payload={
            "user_id": user_id,
            "text": text,
            "type": memory_type,
            "timestamp": datetime.now().isoformat()
        }
    )
    qdrant.upsert(collection_name=COLLECTION_NAME, points=[point])
    print(f"Memory added: {text}")

def search_memory(user_id: str, query: str, limit: int = 5) -> List[str]:
    vector = get_embedding(query)
    results = qdrant.query_points(
        collection_name=COLLECTION_NAME,
        query=vector,
        limit=limit,
    ).points
    return [hit.payload["text"] for hit in results]

def generate_plan_llm(goal_text: str, memories: List[str]) -> Dict[str, Any]:
    memory_context = "\n".join(f"- {m}" for m in memories)
    
    today = datetime.now()
    today_str = today.strftime("%A, %Y-%m-%d")
    
    prompt = f"""
    You are TaskPilot, an expert AI productivity planner.
    Current Date: {today_str}
    Goal: "{goal_text}"
    User Memory/Context:
    {memory_context}
    
    INSTRUCTIONS:
    1. Analyze the goal for specific scheduling constraints (e.g., "Mon, Wed, Fri only", "3 weeks").
    2. If a specific start date or "starting today" is mentioned, align the schedule accordingly.
    3. If the duration is specified (e.g. "3 weeks"), generate a plan for the FULL duration.
    4. If available days are specified (e.g. "Mondays and Fridays"), ONLY schedule on those days.
    5. If the goal is a study plan, break down the subject into logical topics (e.g. "Metabolism", "Enzymes") and distribute them.
    6. For each task, provide the 'day' offset (0=Today) AND the calculated 'date' (YYYY-MM-DD).
    7. Return strict JSON.

    Format:
    {{
      "tasks": [
        {{ "day": 0, "date": "2023-10-27", "title": "Topic: [Topic Name] - [Activity]", "estimated_min": 60 }},
        ...
      ]
    }}
    """
    
    if not openai_client or not OPENAI_API_KEY or OPENAI_API_KEY == "mock-key":
        print(f"Mocking LLM Response for goal: {goal_text}")
        # Mock logic to generate dates
        days_map = {
            "mon": 0, "tue": 1, "wed": 2, "thu": 3, "fri": 4, "sat": 5, "sun": 6,
            "monday": 0, "tuesday": 1, "wednesday": 2, "thursday": 3, "friday": 4, "saturday": 5, "sunday": 6
        }
        
        # Parse duration (crude mock)
        weeks = 1
        if "week" in goal_text:
            import re
            match = re.search(r'(\d+)\s*week', goal_text)
            if match:
                weeks = int(match.group(1))
        
        requested_days = set()
        lower_goal = goal_text.lower()
        for day_name, day_idx in days_map.items():
            if day_name in lower_goal:
                requested_days.add(day_idx)
        
        if not requested_days:
            requested_days = {0, 1, 2, 3, 4} # Mon-Fri default if unspecified

        tasks = []
        
        # We need to map current weekday to 0-6
        current_weekday = today.weekday() # Mon=0, Sun=6
        
        total_days = weeks * 7
        
        generic_topics = ["Introduction", "Core Concepts", "Advanced Theory", "Practice Application", "Review"]
        topic_idx = 0
        
        from datetime import timedelta
        
        for i in range(total_days):
            date_obj = today + timedelta(days=i)
            day_of_week = date_obj.weekday()
            
            if day_of_week in requested_days:
                topic = generic_topics[topic_idx % len(generic_topics)]
                tasks.append({
                    "day": i,
                    "date": date_obj.strftime("%Y-%m-%d"),
                    "title": f"Study {topic}",
                    "estimated_min": 60
                })
                topic_idx += 1

        return {"tasks": tasks}

    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": "You are a helpful planner outputting JSON."},
                  {"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)

    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": "You are a helpful planner outputting JSON."},
                  {"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)

def adapt_plan_llm(current_tasks: List[Dict], reason: str) -> Dict[str, Any]:
    # Adaptation Logic:
    # 1. Identify skipped tasks (status='skipped').
    # 2. Ask LLM to re-distribute their topics to future dates/days.
    # 3. If too many are skipped, prioritize "Core" topics and drop "Optional" ones.
    
    prompt = f"""
    You are TaskPilot Adapter.
    User skipped a task. Reason: "{reason}".
    Current Plan:
    {json.dumps(current_tasks, default=str)}
    
    INSTRUCTIONS:
    1. Find tasks marked 'skipped'.
    2. Move their conceptual topic to a future date/task if possible.
    3. If the user is consistently skipping, suggest a lighter load (remove 1 task from future).
    4. Keep 'done' tasks as is.
    5. Return the updated tasks list JSON.
    """
    
    if not openai_client or not OPENAI_API_KEY or OPENAI_API_KEY == "mock-key":
        print("Mocking Adaptation")
        return {"tasks": current_tasks}

    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": "You are a helpful planner outputting JSON."},
                  {"role": "user", "content": prompt}],
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content) 
