from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.auth import get_current_admin
from app.firebase import get_firestore


router = APIRouter(prefix="/api/store", tags=["Store Management"])


# ============================================================
# SCHEMAS
# ============================================================

class BannerCreate(BaseModel):
    tag: str = Field(min_length=1)
    first: str = Field(min_length=1)
    gold: str = ""
    last: str = ""
    description: str = ""
    image: str = Field(min_length=1)
    promoCode: str = ""
    discountText: str = ""
    active: bool = True


class BannerUpdate(BaseModel):
    tag: Optional[str] = None
    first: Optional[str] = None
    gold: Optional[str] = None
    last: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    promoCode: Optional[str] = None
    discountText: Optional[str] = None
    active: Optional[bool] = None


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=1)
    email: str = Field(min_length=3)
    subject: str = "General Enquiry"
    message: str = Field(min_length=1)


class EnquiryReplyUpdate(BaseModel):
    status: Literal["open", "replied", "closed"] = "replied"
    adminReply: str = ""


class StoreSettingsUpdate(BaseModel):
    storeName: str = "DC."
    tagline: str = "Bespoke Luxury Streetwear"
    supportEmail: str = "support@dcatelier.in"
    supportPhone: str = "+91 98765 43210"
    freeShippingThreshold: float = Field(default=999, ge=0)
    standardShippingFee: float = Field(default=99, ge=0)
    codEnabled: bool = True
    onlinePaymentEnabled: bool = True
    announcementBar: str = "COMPLIMENTARY SHIPPING ON ORDERS OVER ₹999"


# ============================================================
# BANNERS & OFFERS
# ============================================================

@router.get("/banners")
def get_banners():
    db = get_firestore()
    docs = db.collection("banners").stream()

    banners = []
    for doc in docs:
        item = doc.to_dict() or {}
        item["id"] = doc.id
        banners.append(item)

    return {"status": "success", "banners": banners}


@router.post("/banners", status_code=status.HTTP_201_CREATED)
def create_banner(
    payload: BannerCreate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    now = datetime.now(timezone.utc)

    data = payload.model_dump()
    data["createdAt"] = now
    data["updatedAt"] = now

    doc_ref = db.collection("banners").document()
    doc_ref.set(data)

    return {
        "status": "success",
        "message": "Banner created successfully.",
        "banner_id": doc_ref.id,
    }


@router.put("/banners/{banner_id}")
def update_banner(
    banner_id: str,
    payload: BannerUpdate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    doc_ref = db.collection("banners").document(banner_id)

    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Banner not found.")

    updates = payload.model_dump(exclude_unset=True)
    updates["updatedAt"] = datetime.now(timezone.utc)
    doc_ref.update(updates)

    return {"status": "success", "message": "Banner updated."}


@router.delete("/banners/{banner_id}")
def delete_banner(
    banner_id: str,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    doc_ref = db.collection("banners").document(banner_id)

    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Banner not found.")

    doc_ref.delete()
    return {"status": "success", "message": "Banner deleted."}


# ============================================================
# CUSTOMER ENQUIRIES
# ============================================================

@router.post("/enquiries", status_code=status.HTTP_201_CREATED)
def submit_enquiry(payload: EnquiryCreate):
    db = get_firestore()
    now = datetime.now(timezone.utc)

    data = payload.model_dump()
    data["status"] = "open"
    data["adminReply"] = ""
    data["createdAt"] = now
    data["updatedAt"] = now

    doc_ref = db.collection("enquiries").document()
    doc_ref.set(data)

    return {
        "status": "success",
        "message": "Enquiry submitted successfully.",
        "enquiry_id": doc_ref.id,
    }


@router.get("/enquiries")
def list_enquiries(admin: dict = Depends(get_current_admin)):
    db = get_firestore()
    docs = db.collection("enquiries").stream()

    enquiries = []
    for doc in docs:
        item = doc.to_dict() or {}
        item["id"] = doc.id
        enquiries.append(item)

    enquiries.sort(
        key=lambda e: e.get("createdAt") or datetime.min.replace(tzinfo=timezone.utc),
        reverse=True,
    )

    return {"status": "success", "enquiries": enquiries}


@router.patch("/enquiries/{enquiry_id}")
def reply_enquiry(
    enquiry_id: str,
    payload: EnquiryReplyUpdate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    doc_ref = db.collection("enquiries").document(enquiry_id)

    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Enquiry not found.")

    doc_ref.update(
        {
            "status": payload.status,
            "adminReply": payload.adminReply,
            "updatedAt": datetime.now(timezone.utc),
        }
    )

    return {"status": "success", "message": "Enquiry updated."}


@router.delete("/enquiries/{enquiry_id}")
def delete_enquiry(
    enquiry_id: str,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    doc_ref = db.collection("enquiries").document(enquiry_id)

    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Enquiry not found.")

    doc_ref.delete()
    return {"status": "success", "message": "Enquiry deleted."}


# ============================================================
# STORE SETTINGS
# ============================================================

@router.get("/settings")
def get_store_settings():
    db = get_firestore()
    doc = db.collection("settings").document("store").get()

    if not doc.exists:
        return {
            "status": "success",
            "settings": StoreSettingsUpdate().model_dump(),
        }

    return {
        "status": "success",
        "settings": doc.to_dict() or {},
    }


@router.put("/settings")
def save_store_settings(
    payload: StoreSettingsUpdate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    data = payload.model_dump()
    data["updatedAt"] = datetime.now(timezone.utc)

    db.collection("settings").document("store").set(data, merge=True)

    return {
        "status": "success",
        "message": "Store settings saved successfully.",
        "settings": data,
    }