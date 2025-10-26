# backend/crud.py
import sqlite3
from typing import List, Dict

DB_PATH = "database.db"

def get_conn():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn

# -------------------------------------------------
# DB INITIALISATION (creates tables if missing)
# -------------------------------------------------
def init_db():
    conn = get_conn()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course TEXT NOT NULL,
            task_name TEXT NOT NULL,
            due_date DATE NOT NULL,
            priority INTEGER NOT NULL
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS pdfs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    # Insert sample assignments if empty
    cursor.execute("SELECT COUNT(*) FROM assignments")
    if cursor.fetchone()[0] == 0:
        samples = [
            ("AI", "Mini Project Report", "2025-10-27", 5),
            ("ML", "Lab Submission", "2025-10-30", 3),
            ("OS", "Assignment 2", "2025-10-27", 5),
        ]
        cursor.executemany("INSERT INTO assignments (course, task_name, due_date, priority) VALUES (?, ?, ?, ?)", samples)
    conn.commit()
    conn.close()

# -------------------------------------------------
# ASSIGNMENTS
# -------------------------------------------------
def create_assignment(data: dict) -> int:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO assignments (course, task_name, due_date, priority) VALUES (?, ?, ?, ?)",
        (data['course'], data['task_name'], data['due_date'], data['priority'])
    )
    conn.commit()
    aid = cur.lastrowid
    conn.close()
    return aid

def get_all_assignments() -> List[Dict]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT * FROM assignments ORDER BY due_date ASC")
    rows = cur.fetchall()
    conn.close()
    return [dict(row) for row in rows]

# -------------------------------------------------
# PDF METADATA
# -------------------------------------------------
def create_pdf(filename: str) -> int:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("INSERT INTO pdfs (filename) VALUES (?)", (filename,))
    conn.commit()
    pid = cur.lastrowid
    conn.close()
    return pid

def get_all_pdfs() -> List[Dict]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT * FROM pdfs ORDER BY uploaded_at DESC")
    rows = cur.fetchall()
    conn.close()
    return [dict(row) for row in rows]