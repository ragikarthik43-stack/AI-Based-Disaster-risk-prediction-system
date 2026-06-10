"""
Prediction API Routes
=====================
Flood and Cyclone risk prediction endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import get_current_user
from ..models.user import User
from ..models.prediction import FloodPrediction, CyclonePrediction
from ..schemas.schemas import (
    FloodPredictionRequest, FloodPredictionResponse,
    CyclonePredictionRequest, CyclonePredictionResponse
)
from ..services.ml_service import predict_flood_risk, predict_cyclone_risk, get_feature_importance
from ..services.alert_service import create_alert, should_generate_alert

router = APIRouter(prefix="/api/predict", tags=["Predictions"])


@router.post("/flood", response_model=FloodPredictionResponse)
def predict_flood(
    request: FloodPredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Predict flood risk based on environmental data.

    Returns risk percentage and risk level (Low/Medium/High).
    Auto-generates alerts when risk exceeds 70%.
    """
    # Run ML prediction
    risk_percentage, risk_level = predict_flood_risk(
        rainfall=request.rainfall,
        humidity=request.humidity,
        river_water_level=request.river_water_level,
        temperature=request.temperature
    )

    # Save prediction to database
    prediction = FloodPrediction(
        user_id=current_user.user_id,
        rainfall=request.rainfall,
        humidity=request.humidity,
        river_water_level=request.river_water_level,
        temperature=request.temperature,
        risk_percentage=risk_percentage,
        risk_level=risk_level,
        location=request.location
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    # Generate alert if needed
    alert_generated = False
    if should_generate_alert(risk_percentage):
        create_alert(
            db=db,
            user_id=current_user.user_id,
            alert_type="flood",
            risk_level=risk_level,
            risk_percentage=risk_percentage,
            location=request.location,
            details={
                "rainfall": request.rainfall,
                "humidity": request.humidity,
                "river_water_level": request.river_water_level,
                "temperature": request.temperature
            }
        )
        alert_generated = True

    response = FloodPredictionResponse.model_validate(prediction)
    response.alert_generated = alert_generated
    return response


@router.post("/cyclone", response_model=CyclonePredictionResponse)
def predict_cyclone(
    request: CyclonePredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Predict cyclone risk based on meteorological data.

    Returns risk percentage and risk level (Low/Medium/High).
    Auto-generates alerts when risk exceeds 70%.
    """
    risk_percentage, risk_level = predict_cyclone_risk(
        wind_speed=request.wind_speed,
        atmospheric_pressure=request.atmospheric_pressure,
        humidity=request.humidity,
        sea_surface_temperature=request.sea_surface_temperature
    )

    prediction = CyclonePrediction(
        user_id=current_user.user_id,
        wind_speed=request.wind_speed,
        atmospheric_pressure=request.atmospheric_pressure,
        humidity=request.humidity,
        sea_surface_temperature=request.sea_surface_temperature,
        risk_percentage=risk_percentage,
        risk_level=risk_level,
        location=request.location
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    alert_generated = False
    if should_generate_alert(risk_percentage):
        create_alert(
            db=db,
            user_id=current_user.user_id,
            alert_type="cyclone",
            risk_level=risk_level,
            risk_percentage=risk_percentage,
            location=request.location,
            details={
                "wind_speed": request.wind_speed,
                "atmospheric_pressure": request.atmospheric_pressure,
                "humidity": request.humidity,
                "sea_surface_temperature": request.sea_surface_temperature
            }
        )
        alert_generated = True

    response = CyclonePredictionResponse.model_validate(prediction)
    response.alert_generated = alert_generated
    return response


@router.get("/feature-importance/{model_type}")
def feature_importance(model_type: str):
    """Get feature importance for flood or cyclone model."""
    if model_type not in ("flood", "cyclone"):
        raise HTTPException(status_code=400, detail="model_type must be 'flood' or 'cyclone'")
    return get_feature_importance(model_type)
