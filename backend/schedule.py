# backend/schedule.py
import pandas as pd
import logging
from datetime import datetime, timedelta
import os

logger = logging.getLogger(__name__)
TIMETABLE_FILE = "backend/timetable.csv"
PROJECT_FILE = "backend/deadlines.csv"

# Default timetable data (if file is missing or empty)
DEFAULT_TIMETABLE = pd.DataFrame([
    {"day": "Monday", "time": "09:00-10:30", "subject": "Math 101", "room": "Room A", "instructor": "Dr. Smith"},
    {"day": "Monday", "time": "10:45-12:15", "subject": "Physics 201", "room": "Room B", "instructor": "Prof. Johnson"},
    {"day": "Tuesday", "time": "09:00-10:30", "subject": "Computer Science 101", "room": "Lab C", "instructor": "Dr. Lee"},
    {"day": "Wednesday", "time": "09:00-10:30", "subject": "History 102", "room": "Room E", "instructor": "Dr. Wilson"},
    {"day": "Thursday", "time": "09:00-10:30", "subject": "Chemistry 201", "room": "Room G", "instructor": "Dr. Brown"},
    {"day": "Friday", "time": "09:00-10:30", "subject": "Economics 101", "room": "Room I", "instructor": "Prof. Miller"},
    {"day": "Saturday", "time": "", "subject": "", "room": "", "instructor": ""},
    {"day": "Sunday", "time": "", "subject": "", "room": "", "instructor": ""},  # Current day is Sunday, Oct 26, 2025
])

# Default projects data (if file is missing or empty)
DEFAULT_PROJECTS = pd.DataFrame([
    {"Project": "AI Chatbot", "Course": "Artificial Intelligence", "Deadline": "2025-11-05", "Status": "In Progress"},
    {"Project": "ML Model Optimization", "Course": "Machine Learning", "Deadline": "2025-11-10", "Status": "Not Started"},
    {"Project": "OS Scheduling Simulation", "Course": "Operating Systems", "Deadline": "2025-10-30", "Status": "In Progress"},
    {"Project": "Network Topology Visualizer", "Course": "Computer Networks", "Deadline": "2025-11-08", "Status": "Not Started"},
    {"Project": "Mini Project Report", "Course": "Project Work", "Deadline": "2025-11-02", "Status": "In Review"},
])

def check_reminders():
    today = datetime.now()
    day_name = today.strftime("%A")
    
    # Timetable
    if os.path.exists(TIMETABLE_FILE) and os.path.getsize(TIMETABLE_FILE) > 0:
        df = pd.read_csv(TIMETABLE_FILE)
    else:
        df = DEFAULT_TIMETABLE.copy()  # Use default data if file is missing or empty
        logger.warning(f"Using default timetable data (file {TIMETABLE_FILE} not found or empty)")
    today_classes = df[df["day"] == day_name]
    if not today_classes.empty:
        msg = f"Today is {day_name}. You have {len(today_classes)} classes."
        logger.info(msg)
    else:
        logger.info(f"No classes scheduled for {day_name}.")

    # Projects
    if os.path.exists(PROJECT_FILE) and os.path.getsize(PROJECT_FILE) > 0:
        df = pd.read_csv(PROJECT_FILE)
        df["Deadline"] = pd.to_datetime(df["Deadline"]).dt.date
    else:
        df = DEFAULT_PROJECTS.copy()  # Use default data if file is missing or empty
        logger.warning(f"Using default projects data (file {PROJECT_FILE} not found or empty)")
        df["Deadline"] = pd.to_datetime(df["Deadline"]).dt.date
    tomorrow = (today + timedelta(days=1)).date()
    due_soon = df[df["Deadline"] == tomorrow]
    for _, row in due_soon.iterrows():
        msg = f"Reminder: {row['Project']} is due tomorrow!"
        logger.info(msg)
    if due_soon.empty:
        logger.info("No projects due tomorrow.")