
import sys

from firebase_admin import auth as firebase_auth
from app.firebase import initialize_firebase

# Your authorized admin account
ADMIN_UID = "ujYrDK5CXJPTGf4TnVq2AIwf8CU2"


def make_admin():
    try:
        app = initialize_firebase()

        # Verify that this Firebase user exists
        user = firebase_auth.get_user(ADMIN_UID, app=app)

        # Preserve existing custom claims
        custom_claims = user.custom_claims or {}

        # Assign admin permission
        custom_claims["admin"] = True

        firebase_auth.set_custom_user_claims(
            ADMIN_UID,
            custom_claims,
            app=app
        )

        print("--------------------------------")
        print("DC. FASHION ADMIN ROLE ASSIGNED")
        print("--------------------------------")
        print(f"Email: {user.email}")
        print(f"UID: {user.uid}")
        print("Admin: True")
        print("--------------------------------")

    except Exception as error:
        print("Failed to assign admin role:")
        print(str(error))
        sys.exit(1)


if __name__ == "__main__":
    make_admin()
