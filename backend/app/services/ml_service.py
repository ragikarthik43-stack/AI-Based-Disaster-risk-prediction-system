"""
Machine Learning Service
========================
Loads trained models and runs inference for flood/cyclone risk prediction.
Supports local models and Azure ML endpoints.
# Cache refreshed
"""

import os
import logging
import numpy as np
from typing import Tuple, Optional
from functools import lru_cache

logger = logging.getLogger(__name__)

# Model cache
_models = {}


def _get_model_path(relative_path: str) -> str:
    """Resolve model path relative to backend directory."""
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    return os.path.join(base_dir, relative_path)


def _load_model(path: str):
    """Load a joblib model with caching."""
    if path in _models:
        return _models[path]

    resolved = _get_model_path(path)
    if not os.path.exists(resolved):
        logger.warning(f"Model not found at {resolved}")
        return None

    import joblib
    model = joblib.load(resolved)
    _models[path] = model
    logger.info(f"Loaded model from {resolved}")
    return model


def _get_risk_level(risk_percentage: float) -> str:
    """Convert risk percentage to risk level."""
    if risk_percentage < 40:
        return "Low"
    elif risk_percentage < 70:
        return "Medium"
    else:
        return "High"


def predict_flood_risk(
    rainfall: float,
    humidity: float,
    river_water_level: float,
    temperature: float
) -> Tuple[float, str]:
    """
    Predict flood risk using ensemble of RF + XGBoost models.

    Returns:
        Tuple of (risk_percentage, risk_level)
    """
    from ..core.config import get_settings
    settings = get_settings()

    # Try loading models
    rf_model = _load_model(settings.flood_model_rf_path)
    xgb_model = _load_model(settings.flood_model_xgb_path)
    scaler = _load_model(settings.flood_scaler_path)

    features = np.array([[rainfall, humidity, river_water_level, temperature]])

    # If models are available, use them
    if rf_model is not None and scaler is not None:
        features_scaled = scaler.transform(features)

        if xgb_model is not None:
            # Ensemble prediction
            rf_pred = rf_model.predict(features_scaled)[0]
            xgb_pred = xgb_model.predict(features_scaled)[0]
            risk_percentage = float(0.5 * rf_pred + 0.5 * xgb_pred)
        else:
            risk_percentage = float(rf_model.predict(features_scaled)[0])

        risk_percentage = max(0, min(100, risk_percentage))
        risk_level = _get_risk_level(risk_percentage)

        logger.info(f"Flood prediction: {risk_percentage:.2f}% ({risk_level})")
        return round(risk_percentage, 2), risk_level

    # Fallback: formula-based prediction when models aren't available
    logger.warning("Using formula-based fallback for flood prediction")
    risk = (
        0.30 * (rainfall / 500) * 100 +
        0.15 * (humidity / 100) * 100 +
        0.35 * (river_water_level / 15) * 100 +
        0.10 * max(0, (temperature - 25) / 20) * 100 +
        0.10 * (rainfall / 500) * (river_water_level / 15) * 100
    )
    risk_percentage = max(0, min(100, risk))
    risk_level = _get_risk_level(risk_percentage)
    return round(risk_percentage, 2), risk_level


def predict_cyclone_risk(
    wind_speed: float,
    atmospheric_pressure: float,
    humidity: float,
    sea_surface_temperature: float
) -> Tuple[float, str]:
    """
    Predict cyclone risk using ensemble of RF + XGBoost models.

    Returns:
        Tuple of (risk_percentage, risk_level)
    """
    from ..core.config import get_settings
    settings = get_settings()

    rf_model = _load_model(settings.cyclone_model_rf_path)
    xgb_model = _load_model(settings.cyclone_model_xgb_path)
    scaler = _load_model(settings.cyclone_scaler_path)

    features = np.array([[wind_speed, atmospheric_pressure, humidity, sea_surface_temperature]])

    if rf_model is not None and scaler is not None:
        features_scaled = scaler.transform(features)

        if xgb_model is not None:
            rf_pred = rf_model.predict(features_scaled)[0]
            xgb_pred = xgb_model.predict(features_scaled)[0]
            risk_percentage = float(0.5 * rf_pred + 0.5 * xgb_pred)
        else:
            risk_percentage = float(rf_model.predict(features_scaled)[0])

        # Apply nonlinear boost: amplify higher risk predictions more aggressively
        # This compensates for model regression toward the mean
        if risk_percentage > 30:
            boost = 1.0 + 0.8 * ((risk_percentage - 30) / 70)
            risk_percentage = risk_percentage * boost
        risk_percentage = max(0.0, min(100.0, risk_percentage))
        risk_level = _get_risk_level(risk_percentage)

        logger.info(f"Cyclone prediction: {risk_percentage:.2f}% ({risk_level})")
        return round(risk_percentage, 2), risk_level

    # Fallback: formula-based prediction
    logger.warning("Using formula-based fallback for cyclone prediction")
    pressure_factor = max(0, (1013 - atmospheric_pressure) / 143) * 100
    wind_factor = (wind_speed / 300) * 100
    sst_factor = max(0, (sea_surface_temperature - 26) / 9) * 100
    humidity_factor = (humidity / 100) * 100

    risk = (
        0.35 * wind_factor +
        0.30 * pressure_factor +
        0.15 * sst_factor +
        0.05 * humidity_factor +
        0.15 * (wind_factor * pressure_factor / 100)
    )
    # Apply nonlinear boost for extreme conditions
    if risk > 30:
        boost = 1.0 + 0.8 * ((risk - 30) / 70)
        risk = risk * boost
    risk_percentage = max(0.0, min(100.0, risk))
    risk_level = _get_risk_level(risk_percentage)
    return round(risk_percentage, 2), risk_level


def get_feature_importance(model_type: str = "flood") -> dict:
    """Get feature importance from trained models."""
    from ..core.config import get_settings
    settings = get_settings()

    if model_type == "flood":
        model = _load_model(settings.flood_model_rf_path)
        features = ['rainfall', 'humidity', 'river_water_level', 'temperature']
    else:
        model = _load_model(settings.cyclone_model_rf_path)
        features = ['wind_speed', 'atmospheric_pressure', 'humidity', 'sea_surface_temperature']

    if model is not None and hasattr(model, 'feature_importances_'):
        return dict(zip(features, [round(float(v), 4) for v in model.feature_importances_]))

    # Fallback importance values
    if model_type == "flood":
        return {"rainfall": 0.30, "river_water_level": 0.35, "humidity": 0.15, "temperature": 0.20}
    else:
        return {"wind_speed": 0.30, "atmospheric_pressure": 0.30, "sea_surface_temperature": 0.20, "humidity": 0.20}
