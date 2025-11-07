# backend/utils.py
import os
import requests
from typing import Dict
from dotenv import load_dotenv

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "api")
GEMINI_MODEL = "gemini-1.5-flash"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"

def call_gemini_summary(text: str) -> Dict[str, any]:
    headers = {"Content-Type": "application/json"}
    prompt = f"Summarize into a paragraph, list 3-5 key points as bullets, extract formulas:\n\n{text[:3800]}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 1024}
    }
    try:
        response = requests.post(GEMINI_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        result = response.json()
        generated = result["candidates"][0]["content"]["parts"][0]["text"]
        
        lines = [l.strip() for l in generated.split('\n') if l.strip()]
        summary = lines[0] if lines else generated[:200]
        key_points = [l.lstrip('Ã¢â‚¬Â¢- ') for l in lines[1:] if l.startswith('Ã¢â‚¬Â¢') or l.startswith('-')]
        formulas = [l for l in lines if '$' in l or '=' in l]
        
        return {
            "summary": summary,
            "key_points": key_points[:5],
            "formulas": formulas or ["None found"]
        }
    except Exception as e:
        print(f"Gemini error: {e}")
        return {
            "summary": text[:200] + "...",
            "key_points": [],
            "formulas": []
        }