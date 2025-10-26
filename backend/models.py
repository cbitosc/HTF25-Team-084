# backend/models.py
from datetime import date
from typing import List, Optional
from pydantic import BaseModel


# -------------------------------------------------
# ASSIGNMENT MODELS
# -------------------------------------------------
class AssignmentCreate(BaseModel):
    course: str
    task_name: str
    due_date: str  # Changed to str for DB consistency
    priority: int


class AssignmentResponse(BaseModel):
    id: int
    course: str
    task_name: str
    due_date: str  # Changed to str for DB consistency
    priority: int

    model_config = {"from_attributes": True}  # allows .dict() from ORM


# -------------------------------------------------
# SUMMARY MODELS
# -------------------------------------------------
class SummarizeResponse(BaseModel):
    summary: str
    key_points: List[str]
    formulas: List[str]


# -------------------------------------------------
# AUTH MODELS
# -------------------------------------------------
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    confirm_password: Optional[str] = None  # optional – validate in route


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    token: str
    user: dict  # { "email": "...", "name": "..." }


# -------------------------------------------------
# RAG QUERY MODELS
# -------------------------------------------------
class QueryRequest(BaseModel):
    question: str


class QueryResponse(BaseModel):
    answer: str
    sources: List[str]


# -------------------------------------------------
# VOICE QUERY MODELS
# -------------------------------------------------
class VoiceQueryResponse(BaseModel):
    transcription: str
    answer: str
    sources: List[str]