"""
Alerts API Routes
=================
Alert listing, marking as read, and management.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from math import ceil
from typing import Optional
from ..core.database import get_db
from ..core.security import get_current_user
from ..models.user import User
from ..models.alert import Alert
from ..schemas.schemas import AlertResponse, AlertMarkRead, PaginatedResponse

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


@router.get("")
def get_alerts(
    alert_type: Optional[str] = Query(None, regex="^(flood|cyclone)$"),
    is_read: Optional[bool] = None,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get paginated alerts with optional filters."""
    query = db.query(Alert).filter(Alert.user_id == current_user.user_id)

    if alert_type:
        query = query.filter(Alert.alert_type == alert_type)
    if is_read is not None:
        query = query.filter(Alert.is_read == is_read)

    total = query.count()
    total_pages = ceil(total / per_page) if total > 0 else 1

    alerts = query.order_by(desc(Alert.created_at)).offset(
        (page - 1) * per_page
    ).limit(per_page).all()

    return PaginatedResponse(
        items=[AlertResponse.model_validate(a).model_dump() for a in alerts],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.put("/{alert_id}/read", response_model=AlertResponse)
def mark_alert_read(
    alert_id: int,
    body: AlertMarkRead,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark an alert as read or unread."""
    alert = db.query(Alert).filter(
        Alert.alert_id == alert_id,
        Alert.user_id == current_user.user_id
    ).first()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.is_read = body.is_read
    db.commit()
    db.refresh(alert)

    return AlertResponse.model_validate(alert)


@router.put("/read-all")
def mark_all_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark all alerts as read."""
    db.query(Alert).filter(
        Alert.user_id == current_user.user_id,
        Alert.is_read == False
    ).update({"is_read": True})
    db.commit()

    return {"message": "All alerts marked as read"}


@router.get("/unread-count")
def get_unread_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get count of unread alerts."""
    count = db.query(Alert).filter(
        Alert.user_id == current_user.user_id,
        Alert.is_read == False
    ).count()

    return {"unread_count": count}
