from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class GoalRequest(BaseModel):
    user_id: str
    text: str

class Task(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    day: int = Field(..., description="Day index 0-6 or cumulative 0-N")
    date: Optional[str] = Field(None, description="ISO date YYYY-MM-DD")
    title: str
    estimated_min: int
    status: str = "todo"  # todo, done, skipped
    reason: Optional[str] = None

class Plan(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    goal_id: str
    week_start: datetime
    tasks: List[Task]

class Goal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    text: str
    created_at: datetime = Field(default_factory=datetime.now)
    status: str = "active"
    plans: List[Plan] = []

class CheckInRequest(BaseModel):
    user_id: str
    task_id: str
    status: str
    reason: Optional[str] = None
