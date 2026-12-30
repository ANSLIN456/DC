import os
from pathlib import Path
from dotenv import load_dotenv

# Resolve backend directory
BACKEND_DIR = Path(__file__).resolve().parent.parent

# Load backend/.env (ignored gracefully in production when env vars are set in Render)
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

    _raw_sa_path = Path(SERVICE_ACCOUNT_PATH)
    FIREBASE_SERVICE_ACCOUNT = (
        _raw_sa_path if _raw_sa_path.is_absolute()
        else (BACKEND_DIR / _raw_sa_path).resolve()
    )

    REDIS_URL = os.getenv(
        "REDIS_URL",
        "redis://localhost:6379"
    )

    FRONTEND_URL = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    ).rstrip("/")

    # Supabase Storage
    SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
    SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY", "")
    SUPABASE_STORAGE_BUCKET = os.getenv(
        "SUPABASE_STORAGE_BUCKET",
        "product-images"
    )


settings = Settings()