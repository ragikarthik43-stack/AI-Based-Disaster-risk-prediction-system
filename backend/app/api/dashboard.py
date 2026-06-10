"""
Dashboard API Routes
====================
Aggregated dashboard data for the frontend.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta, timezone
from ..core.database import get_db
from ..core.security import get_current_user
from ..models.user import User
from ..models.prediction import FloodPrediction, CyclonePrediction
from ..models.alert import Alert
from ..schemas.schemas import (
    DashboardResponse, DashboardStats, ChartDataPoint,
    FloodPredictionResponse, CyclonePredictionResponse, AlertResponse
)

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get aggregated dashboard data."""
    user_id = current_user.user_id

    # Counts
    total_flood = db.query(func.count(FloodPrediction.prediction_id)).filter(
        FloodPrediction.user_id == user_id
    ).scalar() or 0

    total_cyclone = db.query(func.count(CyclonePrediction.prediction_id)).filter(
        CyclonePrediction.user_id == user_id
    ).scalar() or 0

    total_alerts = db.query(func.count(Alert.alert_id)).filter(
        Alert.user_id == user_id
    ).scalar() or 0

    unread_alerts = db.query(func.count(Alert.alert_id)).filter(
        Alert.user_id == user_id,
        Alert.is_read == False
    ).scalar() or 0

    # Averages
    avg_flood = db.query(func.avg(FloodPrediction.risk_percentage)).filter(
        FloodPrediction.user_id == user_id
    ).scalar() or 0.0

    avg_cyclone = db.query(func.avg(CyclonePrediction.risk_percentage)).filter(
        CyclonePrediction.user_id == user_id
    ).scalar() or 0.0

    # Latest predictions
    latest_flood = db.query(FloodPrediction).filter(
        FloodPrediction.user_id == user_id
    ).order_by(desc(FloodPrediction.created_at)).first()

    latest_cyclone = db.query(CyclonePrediction).filter(
        CyclonePrediction.user_id == user_id
    ).order_by(desc(CyclonePrediction.created_at)).first()

    stats = DashboardStats(
        total_flood_predictions=total_flood,
        total_cyclone_predictions=total_cyclone,
        total_alerts=total_alerts,
        unread_alerts=unread_alerts,
        avg_flood_risk=round(float(avg_flood), 2),
        avg_cyclone_risk=round(float(avg_cyclone), 2),
        latest_flood_risk=round(latest_flood.risk_percentage, 2) if latest_flood else None,
        latest_cyclone_risk=round(latest_cyclone.risk_percentage, 2) if latest_cyclone else None,
        latest_flood_level=latest_flood.risk_level if latest_flood else None,
        latest_cyclone_level=latest_cyclone.risk_level if latest_cyclone else None,
    )

    # Recent predictions (last 10)
    recent_floods = db.query(FloodPrediction).filter(
        FloodPrediction.user_id == user_id
    ).order_by(desc(FloodPrediction.created_at)).limit(10).all()

    recent_cyclones = db.query(CyclonePrediction).filter(
        CyclonePrediction.user_id == user_id
    ).order_by(desc(CyclonePrediction.created_at)).limit(10).all()

    recent_alerts = db.query(Alert).filter(
        Alert.user_id == user_id
    ).order_by(desc(Alert.created_at)).limit(5).all()

    # Chart data - last 7 days of predictions
    chart_data = []
    for i in range(6, -1, -1):
        day = datetime.now(timezone.utc) - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        label = day.strftime("%b %d")

        flood_avg = db.query(func.avg(FloodPrediction.risk_percentage)).filter(
            FloodPrediction.user_id == user_id,
            FloodPrediction.created_at >= day_start,
            FloodPrediction.created_at < day_end
        ).scalar()

        cyclone_avg = db.query(func.avg(CyclonePrediction.risk_percentage)).filter(
            CyclonePrediction.user_id == user_id,
            CyclonePrediction.created_at >= day_start,
            CyclonePrediction.created_at < day_end
        ).scalar()

        chart_data.append(ChartDataPoint(
            label=label,
            flood_risk=round(float(flood_avg), 2) if flood_avg else None,
            cyclone_risk=round(float(cyclone_avg), 2) if cyclone_avg else None
        ))

    # Risk distribution
    risk_distribution = {
        "flood": {
            "low": db.query(func.count(FloodPrediction.prediction_id)).filter(
                FloodPrediction.user_id == user_id, FloodPrediction.risk_level == "Low"
            ).scalar() or 0,
            "medium": db.query(func.count(FloodPrediction.prediction_id)).filter(
                FloodPrediction.user_id == user_id, FloodPrediction.risk_level == "Medium"
            ).scalar() or 0,
            "high": db.query(func.count(FloodPrediction.prediction_id)).filter(
                FloodPrediction.user_id == user_id, FloodPrediction.risk_level == "High"
            ).scalar() or 0,
        },
        "cyclone": {
            "low": db.query(func.count(CyclonePrediction.prediction_id)).filter(
                CyclonePrediction.user_id == user_id, CyclonePrediction.risk_level == "Low"
            ).scalar() or 0,
            "medium": db.query(func.count(CyclonePrediction.prediction_id)).filter(
                CyclonePrediction.user_id == user_id, CyclonePrediction.risk_level == "Medium"
            ).scalar() or 0,
            "high": db.query(func.count(CyclonePrediction.prediction_id)).filter(
                CyclonePrediction.user_id == user_id, CyclonePrediction.risk_level == "High"
            ).scalar() or 0,
        }
    }

    return DashboardResponse(
        stats=stats,
        recent_flood_predictions=[FloodPredictionResponse.model_validate(p) for p in recent_floods],
        recent_cyclone_predictions=[CyclonePredictionResponse.model_validate(p) for p in recent_cyclones],
        recent_alerts=[AlertResponse.model_validate(a) for a in recent_alerts],
        chart_data=chart_data,
        risk_distribution=risk_distribution
    )
