"""
History API Routes
==================
Paginated prediction history with filters.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional
from math import ceil
from ..core.database import get_db
from ..core.security import get_current_user
from ..models.user import User
from ..models.prediction import FloodPrediction, CyclonePrediction
from ..schemas.schemas import FloodPredictionResponse, CyclonePredictionResponse, PaginatedResponse

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("")
def get_history(
    prediction_type: str = Query("all", regex="^(all|flood|cyclone)$"),
    risk_level: Optional[str] = Query(None, regex="^(Low|Medium|High)$"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get paginated prediction history.

    Filters:
    - prediction_type: all, flood, cyclone
    - risk_level: Low, Medium, High
    - page: page number
    - per_page: items per page
    """
    user_id = current_user.user_id
    items = []

    if prediction_type in ("all", "flood"):
        query = db.query(FloodPrediction).filter(FloodPrediction.user_id == user_id)
        if risk_level:
            query = query.filter(FloodPrediction.risk_level == risk_level)
        flood_records = query.order_by(desc(FloodPrediction.created_at)).all()
        for record in flood_records:
            item = FloodPredictionResponse.model_validate(record).model_dump()
            item["type"] = "flood"
            items.append(item)

    if prediction_type in ("all", "cyclone"):
        query = db.query(CyclonePrediction).filter(CyclonePrediction.user_id == user_id)
        if risk_level:
            query = query.filter(CyclonePrediction.risk_level == risk_level)
        cyclone_records = query.order_by(desc(CyclonePrediction.created_at)).all()
        for record in cyclone_records:
            item = CyclonePredictionResponse.model_validate(record).model_dump()
            item["type"] = "cyclone"
            items.append(item)

    # Sort all items by created_at descending
    items.sort(key=lambda x: x["created_at"], reverse=True)

    # Paginate
    total = len(items)
    total_pages = ceil(total / per_page) if total > 0 else 1
    start = (page - 1) * per_page
    end = start + per_page
    paginated_items = items[start:end]

    return PaginatedResponse(
        items=paginated_items,
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.get("/flood")
def get_flood_history(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get flood prediction history."""
    user_id = current_user.user_id
    query = db.query(FloodPrediction).filter(FloodPrediction.user_id == user_id)
    total = query.count()
    total_pages = ceil(total / per_page) if total > 0 else 1

    records = query.order_by(desc(FloodPrediction.created_at)).offset(
        (page - 1) * per_page
    ).limit(per_page).all()

    return PaginatedResponse(
        items=[FloodPredictionResponse.model_validate(r).model_dump() for r in records],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@router.get("/cyclone")
def get_cyclone_history(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get cyclone prediction history."""
    user_id = current_user.user_id
    query = db.query(CyclonePrediction).filter(CyclonePrediction.user_id == user_id)
    total = query.count()
    total_pages = ceil(total / per_page) if total > 0 else 1

    records = query.order_by(desc(CyclonePrediction.created_at)).offset(
        (page - 1) * per_page
    ).limit(per_page).all()

    return PaginatedResponse(
        items=[CyclonePredictionResponse.model_validate(r).model_dump() for r in records],
        total=total,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )
