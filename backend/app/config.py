
import os
from pathlib import Path
from dotenv import load_dotenv

# Resolve backend directory
BACKEND_DIR = Path(__file__).resolve().parent.parent

# Load backend/.env
load_dotenv(BACKEND_DIR / ".env")


class Settings:
    APP_NAME = "DC. Fashion API"
    APP_VERSION = "1.0.0"

    FIREBASE_PROJECT_ID = os.getenv(
        "FIREBASE_PROJECT_ID",
        "print-929c4"
    )

    SERVICE_ACCOUNT_PATH = os.getenv(
        "FIREBASE_SERVICE_ACCOUNT",
        "serviceAccountKey.json"
    )

    FIREBASE_SERVICE_ACCOUNT = (
        BACKEND_DIR / SERVICE_ACCOUNT_PATH
    ).resolve()

    REDIS_URL = os.getenv(
        "REDIS_URL",
        "redis://localhost:6379"
    )

    FRONTEND_URL = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    )


settings = Settings()

