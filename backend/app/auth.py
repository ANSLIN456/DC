
from fastapi import Depends, HTTPException, status
from fastapi.security import (
    HTTPAuthorizationCredentials,
    HTTPBearer,
)

from firebase_admin import auth as firebase_auth

from app.firebase import initialize_firebase


bearer_scheme = HTTPBearer(auto_error=False)


# --------------------------------------------------
# VERIFY FIREBASE USER TOKEN
# --------------------------------------------------

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(
        bearer_scheme
    ),
):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    try:
        firebase_app = initialize_firebase()

        decoded_token = firebase_auth.verify_id_token(
            credentials.credentials,
            check_revoked=True,
            app=firebase_app,
        )

        return {
            "uid": decoded_token["uid"],
            "email": decoded_token.get("email"),
            "email_verified": decoded_token.get(
                "email_verified",
                False,
            ),
            "admin": decoded_token.get("admin", False),
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )


# --------------------------------------------------
# VERIFY ADMIN ACCESS
# --------------------------------------------------

async def get_current_admin(
    current_user: dict = Depends(get_current_user),
):
    if current_user.get("admin") is not True:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required.",
        )

    return current_user
