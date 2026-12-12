from datetime import datetime, timezone
from typing import Literal, Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from google.cloud import firestore
from pydantic import BaseModel, Field

from app.auth import get_current_admin, get_current_user
from app.firebase import get_firestore


router = APIRouter(prefix="/api/orders", tags=["Orders"])


# --------------------------------------------------
# ORDER SCHEMAS
# --------------------------------------------------

class OrderItemInput(BaseModel):
    productId: str
    name: str
    image: str = ""
    price: float = Field(gt=0)
    quantity: int = Field(ge=1, le=50)
    selectedSize: str = "L"
    selectedColor: dict = Field(default_factory=dict)


class CustomerDetails(BaseModel):
    name: str = Field(min_length=1)
    email: str = Field(min_length=3)
    phone: str = Field(min_length=10, max_length=15)
    address: str = Field(min_length=1)
    city: str = Field(min_length=1)
    state: str = Field(min_length=1)
    pincode: str = Field(min_length=6, max_length=6)


class OrderCreate(BaseModel):
    customer: CustomerDetails
    items: list[OrderItemInput] = Field(min_length=1)
    paymentMethod: Literal["cod", "online"] = "cod"


class OrderStatusUpdate(BaseModel):
    orderStatus: Literal[
        "placed",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled",
    ]
    paymentStatus: Optional[Literal["pending", "paid", "failed"]] = None


# --------------------------------------------------
# CREATE ORDER (AUTHENTICATED CUSTOMER)
# --------------------------------------------------

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_order(
    order_in: OrderCreate,
    current_user: dict = Depends(get_current_user),
):
    db = get_firestore()

    verified_items = []
    subtotal = 0.0

    # Verify products and stock in Firestore
    for item in order_in.items:
        product_ref = db.collection("products").document(item.productId)
        product_doc = product_ref.get()

        if not product_doc.exists:
            raise HTTPException(
                status_code=404,
                detail=f"Product '{item.name}' was not found.",
            )

        product_data = product_doc.to_dict() or {}
        available_stock = int(product_data.get("stock", 0))

        if available_stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Insufficient stock for '{product_data.get('name', item.name)}'. "
                    f"Available: {available_stock}."
                ),
            )

        unit_price = float(product_data.get("price", item.price))
        line_total = round(unit_price * item.quantity, 2)
        subtotal += line_total

        verified_items.append(
            {
                "productId": item.productId,
                "name": product_data.get("name", item.name),
                "image": product_data.get("image", item.image),
                "price": unit_price,
                "quantity": item.quantity,
                "selectedSize": item.selectedSize,
                "selectedColor": item.selectedColor,
                "lineTotal": line_total,
            }
        )

    subtotal = round(subtotal, 2)
    shipping = 0.0 if subtotal >= 999 else 99.0
    total = round(subtotal + shipping, 2)

    order_code = f"DC-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid4().hex[:6].upper()}"
    now = datetime.now(timezone.utc)

    # COD orders are confirmed upon placement with payment due on delivery;
    # Online orders remain pending until gateway verification.
    payment_status = "pending"
    order_status = "confirmed" if order_in.paymentMethod == "cod" else "placed"

    order_payload = {
        "orderId": order_code,
        "userId": current_user["uid"],
        "userEmail": current_user.get("email"),
        "customer": order_in.customer.model_dump(),
        "items": verified_items,
        "subtotal": subtotal,
        "shipping": shipping,
        "total": total,
        "paymentMethod": order_in.paymentMethod,
        "paymentStatus": payment_status,
        "orderStatus": order_status,
        "createdAt": now,
        "updatedAt": now,
    }

    # Atomically decrement stock and save order
    batch = db.batch()

    for item in verified_items:
        product_ref = db.collection("products").document(item["productId"])
        batch.update(
            product_ref,
            {
                "stock": firestore.Increment(-item["quantity"]),
                "updatedAt": now,
            },
        )

    order_ref = db.collection("orders").document(order_code)
    batch.set(order_ref, order_payload)
    batch.commit()

    return {
        "status": "success",
        "message": "Order placed successfully.",
        "order": {
            "id": order_code,
            "orderId": order_code,
            "subtotal": subtotal,
            "shipping": shipping,
            "total": total,
            "paymentMethod": order_in.paymentMethod,
            "paymentStatus": payment_status,
            "orderStatus": order_status,
        },
    }


# --------------------------------------------------
# GET LOGGED-IN CUSTOMER ORDERS
# --------------------------------------------------

@router.get("/my")
def get_my_orders(
    current_user: dict = Depends(get_current_user),
):
    db = get_firestore()

    docs = (
        db.collection("orders")
        .where("userId", "==", current_user["uid"])
        .stream()
    )

    orders = []
    for doc in docs:
        data = doc.to_dict() or {}
        data["id"] = doc.id
        orders.append(data)

    orders.sort(
        key=lambda o: o.get("createdAt") or datetime.min.replace(tzinfo=timezone.utc),
        reverse=True,
    )

    return {
        "status": "success",
        "count": len(orders),
        "orders": orders,
    }


# --------------------------------------------------
# GET ALL ORDERS (ADMIN ONLY)
# --------------------------------------------------

@router.get("/")
def get_all_orders(
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()

    docs = db.collection("orders").stream()

    orders = []
    for doc in docs:
        data = doc.to_dict() or {}
        data["id"] = doc.id
        orders.append(data)

    orders.sort(
        key=lambda o: o.get("createdAt") or datetime.min.replace(tzinfo=timezone.utc),
        reverse=True,
    )

    return {
        "status": "success",
        "count": len(orders),
        "orders": orders,
    }


# --------------------------------------------------
# UPDATE ORDER STATUS (ADMIN ONLY)
# --------------------------------------------------

@router.patch("/{order_id}/status")
def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    admin: dict = Depends(get_current_admin),
):
    db = get_firestore()
    order_ref = db.collection("orders").document(order_id)

    if not order_ref.get().exists:
        raise HTTPException(
            status_code=404,
            detail="Order not found.",
        )

    updates = {
        "orderStatus": payload.orderStatus,
        "updatedAt": datetime.now(timezone.utc),
    }

    if payload.paymentStatus is not None:
        updates["paymentStatus"] = payload.paymentStatus

    order_ref.update(updates)

    return {
        "status": "success",
        "message": "Order status updated successfully.",
    }