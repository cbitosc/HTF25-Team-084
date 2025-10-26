import sqlite3
import os
from datetime import datetime

DATABASE_PATH = "student_assistant.db"

def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Assignments
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course TEXT NOT NULL,
            task_name TEXT NOT NULL,
            due_date DATE NOT NULL,
            priority INTEGER NOT NULL
        )
    ''')

    # PDFs
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS pdfs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Insert sample assignments if empty
    cursor.execute("SELECT COUNT(*) FROM assignments")
    if cursor.fetchone()[0] == 0:
        samples = [
            ("AI", "Mini Project Report", "2025-10-27", 5),
            ("ML", "Lab Submission", "2025-10-30", 3),
            ("OS", "Assignment 2", "2025-10-27", 5),
        ]
        cursor.executemany("INSERT INTO assignments (course, task_name, due_date, priority) VALUES (?, ?, ?, ?)", samples)
        print("Sample assignments inserted.")

    conn.commit()
    conn.close()

init_db()