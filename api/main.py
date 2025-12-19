from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import GoalRequest, Goal, Plan, Task, CheckInRequest
from dotenv import load_dotenv

load_dotenv()

from services import init_qdrant, add_memory, search_memory, generate_plan_llm, adapt_plan_llm
import uuid
from datetime import datetime

app = FastAPI(title="TaskPilot API", description="Backend for TaskPilot AI Agent")

# Origins for CORS - allow all for hackathon
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for MVP
DB = {
    "goals": {},
    "plans": {},
    "users": {}
}

@app.on_event("startup")
def startup():
    init_qdrant()
    print("Startup complete. Qdrant initialized.")

@app.post("/goals", response_model=Plan)
def create_goal(req: GoalRequest):
    # 1. Store Goal
    goal_id = str(uuid.uuid4())
    DB["goals"][goal_id] = {
        "id": goal_id,
        "user_id": req.user_id,
        "text": req.text,
        "created_at": datetime.now()
    }
    
    # 2. Memory Retrieval
    memories = search_memory(req.user_id, req.text)
    
    # 3. Generate Plan
    plan_data = generate_plan_llm(req.text, memories)
    
    # 4. Save Plan
    plan_id = str(uuid.uuid4())
    tasks_obj = []
    for t in plan_data.get("tasks", []):
         tasks_obj.append(Task(**t))
         
    plan = Plan(
        id=plan_id,
        goal_id=goal_id,
        week_start=datetime.now(),
        tasks=tasks_obj
    )
    DB["plans"][req.user_id] = plan # Simple 1 plan per user for MVP
    
    # 5. Store Goal in Memory
    add_memory(req.user_id, f"Goal set: {req.text}", "goal")
    
    return plan

@app.get("/plan", response_model=Plan)
def get_plan(user_id: str):
    plan = DB["plans"].get(user_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan

@app.post("/checkin")
def check_in(req: CheckInRequest):
    # 1. Update Task
    plan = DB["plans"].get(req.user_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    
    found = False
    for t in plan.tasks:
        if t.id == req.task_id:
            t.status = req.status
            t.reason = req.reason
            found = True
            break
            
    if not found:
        # In a real app we might look harder, but for MVP ignore or search
        pass

    # 2. Record Memory
    if req.status == "skipped" and req.reason:
         add_memory(req.user_id, f"Skipped task because: {req.reason}", "pattern")

    # 3. Adapt if needed
    if req.status == "skipped":
        # logic to move tasks or rebalance
        # For MVP, we just append a note to the next day's task or leave it
        pass
        
    return {"status": "updated", "plan": plan}

@app.post("/vapi/webhook")
def vapi_webhook(payload: dict):
    # Handle Vapi intents
    # payload structure depends on Vapi config
    # This is a stub for the hackathon
    print(f"Vapi Payload: {payload}")
    return {"message": "received"}
