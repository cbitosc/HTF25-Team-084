import speech_recognition as sr
import logging

logger = logging.getLogger(__name__)

def transcribe_audio(audio_path: str) -> str | None:
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(audio_path) as source:
            audio = recognizer.record(source)
        text = recognizer.recognize_google(audio)
        logger.info(f"[Voice] Transcribed: {text}")
        return text
    except sr.UnknownValueError:
        logger.warning("[Voice] Could not understand audio")
        return None
    except Exception as e:
        logger.error(f"[Voice] Transcription error: {e}")
        return None