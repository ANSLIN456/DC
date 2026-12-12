from pathlib import Path
from datetime import datetime, timezone
from typing import Any, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

from app.auth import get_current_admin
from app.firebase import get_firestore


router = APIRouter(prefix="/api/products", tags=["Products"])

# backend/static/uploads/
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "static" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_IMAGE_SIZE = 5 * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


# --------------------------------------------------
# PRODUCT SCHEMAS
# --------------------------------------------------

class ProductCreate(BaseModel):
    name: str
    description: str = ""
    category: str = ""
    price: float
    mrp: float = 0
    stock: int = 0
    rating: float = 0
    reviewsCount: int = 0
    image: str
    backPrintImage: str = ""
    gallery: list[str] = Field(default_factory=list)
    sizes: list[str] = Field(default_factory=list)
    colors: list[dict[str, Any]] = Field(default_factory=list)
    badge: str = ""


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    mrp: Optional[float] = None
    stock: Optional[int] = None
    rating: Optional[float] = None
    reviewsCount: Optional[int] = None
    image: Optional[str] = None
    backPrintImage: Optional[str] = None
    gallery: Optional[list[str]] = None
    sizes: Optional[list[str]] = None
    colors: Optional[list[dict[str, Any]]] = None
    badge: Optional[str] = None


# --------------------------------------------------
# UPLOAD PRODUCT IMAGE
# Admin only
# --------------------------------------------------

@router.post("/upload-image")
async def upload_product_image(
    request: Request,
    file: UploadFile = File(...),
    admin: dict = Depends(get_current_admin),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed.",
        )

    contents = await file.read(MAX_IMAGE_SIZE + 1)

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="The selected image is empty.",
        )

    if len(contents) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image must be 5 MB or smaller.",
        )

    extension = ALLOWED_IMAGE_TYPES[file.content_type]
    filename = f"{uuid4().hex}{extension}"
    destination = UPLOAD_DIR / filename

    try:
        destination.write_bytes(contents)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Unable to save image on the server.",
        )

    image_url = (
        str(request.base_url).rstrip("/")
        + f"/static/uploads/{filename}"
    )

    return {
        "status": "success",
        "message": "Image uploaded successfully.",
        "image_url": image_url,
        "filename": filename,
    }


# --------------------------------------------------
# GET ALL PRODUCTS
# Public
# --------------------------------------------------

@router.get("/")
def get_products():
    db = get_firestore()

    documents = db.collection("products").stream()

    products = []

    for document in documents:
        product = document.to_dict() or {}
        product["id"] = document.id
        products.append(product)

    return {
        "status": "success",
        "count": len(products),
        "products": products,
    }


# --------------------------------------------------
# GET SINGLE PRODUCT
# Public
# --------------------------------------------------

@router.get("/{product_id}")
def get_product(product_id: str):
    db = get_firestore()

    document = (
        db.collection("products")
        .document(product_id)
        .get()
    )

    if not document.exists:
        raise HTTPException(
            status_code=404,
            detail="Product not found.",
        )

    product = document.to_dict() or {}
    product["id"] = document.id

    return {
        "status": "success",
        "product": product,
    }


# --------------------------------------------------
# CREATE PRODUCT
# Admin only
# --------------------------------------------------

@router.post("/")
def create_product(
    product: ProductCreate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()

    product_data = product.model_dump()

    product_data["createdAt"] = datetime.now(timezone.utc)
    product_data["updatedAt"] = datetime.now(timezone.utc)

    document_ref = db.collection("products").document()
    document_ref.set(product_data)

    return {
        "status": "success",
        "message": "Product created successfully.",
        "product_id": document_ref.id,
    }


# --------------------------------------------------
# UPDATE PRODUCT
# Admin only
# --------------------------------------------------

@router.put("/{product_id}")
def update_product(
    product_id: str,
    product: ProductUpdate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()

    document_ref = (
        db.collection("products")
        .document(product_id)
    )

    if not document_ref.get().exists:
        raise HTTPException(
            status_code=404,
            detail="Product not found.",
        )

    update_data = product.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No product fields were provided.",
        )

    update_data["updatedAt"] = datetime.now(timezone.utc)

    document_ref.update(update_data)

    return {
        "status": "success",
        "message": "Product updated successfully.",
    }


# --------------------------------------------------
# DELETE PRODUCT
# Admin only
# --------------------------------------------------

@router.delete("/{product_id}")
def delete_product(
    product_id: str,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()

    document_ref = (
        db.collection("products")
        .document(product_id)
    )

    if not document_ref.get().exists:
        raise HTTPException(
            status_code=404,
            detail="Product not found.",
        )

    document_ref.delete()

    return {
        "status": "success",
        "message": "Product deleted successfully.",
    }