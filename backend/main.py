# backend/main.py
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from typing import List, Dict
import os
import shutil
import tempfile
import logging
from datetime import datetime, date, timedelta
import jwt
from passlib.context import CryptContext

# --- Custom imports ---
from models import (
    AssignmentCreate, AssignmentResponse, SummarizeResponse,
    QueryRequest, QueryResponse, VoiceQueryResponse,
    LoginRequest, LoginResponse, RegisterRequest
)
from crud import (
    create_assignment, get_all_assignments,
    create_pdf, get_all_pdfs, init_db
)
from rag.pdf_processor import extract_text_from_pdf, chunk_text
from rag.faiss_store import add_to_index, query_similarity
from rag.rag_chain import rag_query
from utils import call_gemini_summary
from voice import transcribe_audio
from schedule import check_reminders
from apscheduler.schedulers.background import BackgroundScheduler
import pandas as pd

# --- Logging ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# --- Global Paths ---
UPLOAD_DIR = "backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

TIMETABLE_FILE = "backend/timetable.csv"
PROJECT_FILE = "backend/deadlines.csv"
# --- Auth ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "your-super-secret-jwt-key-change-in-prod"   # use .env later
ALGORITHM = "HS256"
users_db: Dict[str, dict] = {}   # in-memory (replace with SQLite later)

# --- Scheduler ---
scheduler: BackgroundScheduler | None = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialise DB **once** when the app starts
    global scheduler
    try:
        init_db()
        scheduler = BackgroundScheduler()
        scheduler.add_job(check_reminders, "interval", hours=6)
        scheduler.start()
        logger.info("Reminder scheduler started")
        yield
    except Exception as e:
        logger.error(f"Error during lifespan startup: {e}")
        raise
    finally:
        if scheduler:
            try:
                scheduler.shutdown(wait=True)  # Ensure clean shutdown
                logger.info("Reminder scheduler stopped")
            except Exception as e:
                logger.error(f"Error during scheduler shutdown: {e}")

# --- App ---
app = FastAPI(lifespan=lifespan, title="Student Assistant API")
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================================
#           ENDPOINTS
# ================================

@app.get("/")
async def root():
    return {"message": "Student Assistant API running"}

# -------------------------------------------------
#  AUTH Ã¢â‚¬â€œ exactly what the React UI sends
# -------------------------------------------------
@app.post("/register")
async def register(request: RegisterRequest):
    # Check if email already exists
    if request.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Hash password
    hashed = pwd_context.hash(request.password)

    # Save user with name
    users_db[request.email] = {
        "email": request.email,
        "hashed": hashed,
        "name": request.name  # <-- store name
    }

    logger.info(f"Registered: {request.email} ({request.name})")
    return {"message": "User registered successfully"}

@app.post("/login")
async def login(request: LoginRequest):
    user = users_db.get(request.email)
    if not user or not pwd_context.verify(request.password, user["hashed"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    payload = {
        "sub": request.email,
        "exp": datetime.utcnow() + timedelta(hours=24)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

    logger.info(f"Login successful: {request.email}")
    return {
        "token": token,
        "user": {"email": request.email, "name": user.get("name", "")}
    }

# --- Assignments ---
@app.get("/assignments", response_model=List[AssignmentResponse])
async def get_assignments():
    assignments = get_all_assignments()
    return [AssignmentResponse(**assignment) for assignment in assignments]

@app.post("/assignments", response_model=AssignmentResponse)
async def add_assignment(assignment: AssignmentCreate):
    if not 1 <= assignment.priority <= 5:
        raise HTTPException(400, "Priority must be between 1 and 5")
    data = assignment.dict()
    # due_date is already a string from frontend, no conversion needed
    aid = create_assignment(data)
    return AssignmentResponse(id=aid, **data)

# --- PDF Upload + Notes ---
@app.post("/upload_pdf")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files allowed")
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    text = extract_text_from_pdf(file_path)
    pid = create_pdf(file.filename)
    chunks = chunk_text(text)
    add_to_index(chunks, pid)
    return {"id": pid, "filename": file.filename, "status": "uploaded and indexed"}

@app.get("/pdfs")
async def list_pdfs():
    pdfs = get_all_pdfs()
    return {"pdfs": sorted(pdfs, key=lambda x: x["uploaded_at"], reverse=True)}

@app.get("/api/notes")
async def list_notes():
    pdfs = get_all_pdfs()
    notes = [
        {
            "id": p["id"],
            "filename": p["filename"],
            "uploaded_at": p["uploaded_at"]
        }
        for p in pdfs
        if os.path.exists(os.path.join(UPLOAD_DIR, p["filename"]))
    ]
    return {"notes": sorted(notes, key=lambda x: x["uploaded_at"], reverse=True)}

@app.post("/summarize_pdf", response_model=SummarizeResponse)
async def summarize_pdf(filename: str = Form(...)):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(404, "PDF not found")
    text = extract_text_from_pdf(file_path)
    result = call_gemini_summary(text)
    return SummarizeResponse(**result)

# --- Timetable & Projects ---
@app.get("/timetable")
async def get_timetable():
    if not os.path.exists(TIMETABLE_FILE):
        return []
    df = pd.read_csv(TIMETABLE_FILE)
    today = datetime.now().strftime("%A")
    return df[df["day"] == today].to_dict(orient="records")

@app.get("/projects")
async def get_projects():
    if not os.path.exists(PROJECT_FILE):
        return []
    df = pd.read_csv(PROJECT_FILE)
    df["Deadline"] = pd.to_datetime(df["Deadline"]).dt.strftime("%Y-%m-%d")
    return df.to_dict(orient="records")

# --- RAG ---
@app.post("/ask_text", response_model=QueryResponse)
async def ask_text(request: QueryRequest):
    chunks = query_similarity(request.question, top_k=5)
    if not chunks:
        answer = "I don't have enough information from your notes."
        sources = []
    else:
        answer, sources = rag_query(request.question, chunks)
    return QueryResponse(answer=answer, sources=sources)

# --- Voice ---
@app.post("/ask_voice", response_model=VoiceQueryResponse)
async def ask_voice(file: UploadFile = File(...)):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(400, "Audio file required")
    suffix = ".wav" if file.filename and file.filename.endswith(".wav") else ".webm"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name
    try:
        transcript = transcribe_audio(tmp_path)
        if not transcript:
            raise ValueError("Could not transcribe audio")
        chunks = query_similarity(transcript, top_k=5)
        if chunks:
            answer, sources = rag_query(transcript, chunks)
        else:
            answer = call_gemini_summary(transcript)["summary"]
            sources = []
        return VoiceQueryResponse(transcription=transcript, answer=answer, sources=sources)
    except Exception as e:
        logger.error(f"Voice query error: {e}")
        raise HTTPException(500, "Voice processing failed")
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)