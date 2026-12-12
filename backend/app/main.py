import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.firebase import get_firestore
from app.auth import get_current_user
from app.products import router as products_router
from app.orders import router as orders_router
from app.store_management import router as store_router


# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("dc_backend")


# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        settings.FRONTEND_URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Product image storage
BACKEND_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BACKEND_DIR / "static"
UPLOAD_DIR = STATIC_DIR / "uploads"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# Serve uploaded product images
app.mount(
    "/static",
    StaticFiles(directory=str(STATIC_DIR)),
    name="static"
)


# API routes
app.include_router(products_router)
app.include_router(orders_router)
app.include_router(store_router)


# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Welcome to DC. Fashion API",
        "status": "running"
    }


# Backend health check
@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "service": "DC. Backend"
    }


# Firebase health check
@app.get("/api/health/firebase")
async def firebase_health():
    try:
        db = get_firestore()

        db.collection("_connection_test").limit(1).get()

        return {
            "status": "connected",
            "service": "Firebase Firestore",
            "project": settings.FIREBASE_PROJECT_ID
        }

    except Exception:
        logger.exception("Firebase connection test failed")

        raise HTTPException(
            status_code=503,
            detail="Firebase connection failed. Check backend configuration."
        )


# Current authenticated user
@app.get("/api/auth/me")
async def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "status": "authenticated",
        "user": current_user
    }