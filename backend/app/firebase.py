
import firebase_admin
from firebase_admin import credentials, firestore

from app.config import settings


def initialize_firebase():
    # Reuse an existing Firebase app
    if firebase_admin._apps:
        return firebase_admin.get_app()

    service_account_path = settings.FIREBASE_SERVICE_ACCOUNT

    if not service_account_path.is_file():
        raise FileNotFoundError(
            "Firebase service account file was not found."
        )

    credential = credentials.Certificate(
        str(service_account_path)
    )

    app = firebase_admin.initialize_app(
        credential,
        {
            "projectId": settings.FIREBASE_PROJECT_ID
        }
    )

    return app


def get_firestore():
    app = initialize_firebase()
    return firestore.client(app=app)
