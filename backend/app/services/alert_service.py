"""
Alert Service
=============
Creates alerts and optionally triggers Azure Logic Apps / Communication Services.
"""

import logging
import httpx
from typing import Optional
from sqlalchemy.orm import Session
from ..models.alert import Alert
from ..core.config import get_settings

logger = logging.getLogger(__name__)


def create_alert(
    db: Session,
    user_id: int,
    alert_type: str,
    risk_level: str,
    risk_percentage: float,
    location: Optional[str] = None,
    details: Optional[dict] = None
) -> Alert:
    """
    Create an alert when risk exceeds 70%.

    Args:
        db: Database session
        user_id: User who triggered the prediction
        alert_type: 'flood' or 'cyclone'
        risk_level: 'Low', 'Medium', or 'High'
        risk_percentage: Risk value
        location: Optional location name
        details: Optional dict with input parameters
    """
    # Build alert message
    location_str = f" in {location}" if location else ""

    if alert_type == "flood":
        detail_parts = []
        if details:
            if 'rainfall' in details:
                detail_parts.append(f"Rainfall: {details['rainfall']}mm")
            if 'river_water_level' in details:
                detail_parts.append(f"River Level: {details['river_water_level']}m")
        details_str = ". " + ", ".join(detail_parts) if detail_parts else ""
        message = (
            f"⚠️ High flood risk detected{location_str}! "
            f"Risk Level: {risk_percentage:.1f}% ({risk_level}){details_str}. "
            f"Immediate precautions are recommended."
        )
    else:
        detail_parts = []
        if details:
            if 'wind_speed' in details:
                detail_parts.append(f"Wind Speed: {details['wind_speed']} km/h")
            if 'atmospheric_pressure' in details:
                detail_parts.append(f"Pressure: {details['atmospheric_pressure']} hPa")
        details_str = ". " + ", ".join(detail_parts) if detail_parts else ""
        message = (
            f"🌀 High cyclone risk detected{location_str}! "
            f"Risk Level: {risk_percentage:.1f}% ({risk_level}){details_str}. "
            f"Evacuations may be necessary."
        )

    # Save to database
    alert = Alert(
        user_id=user_id,
        alert_type=alert_type,
        risk_level=risk_level,
        risk_percentage=risk_percentage,
        message=message,
        is_read=False
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)

    logger.info(f"Alert created: {alert_type} - {risk_percentage}% for user {user_id}")

    # Trigger Azure Logic App webhook (if configured)
    _trigger_logic_app(alert, location)

    return alert


def _trigger_logic_app(alert: Alert, location: Optional[str] = None):
    """Send alert to Azure Logic App webhook for email notifications."""
    settings = get_settings()

    if not settings.azure_logic_app_webhook_url:
        logger.debug("Azure Logic App webhook not configured, skipping external notification")
        return

    try:
        payload = {
            "alert_type": alert.alert_type,
            "risk_level": alert.risk_level,
            "risk_percentage": alert.risk_percentage,
            "message": alert.message,
            "location": location or "Unknown",
            "timestamp": str(alert.created_at),
            "recipient_email": settings.alert_email_to
        }

        with httpx.Client(timeout=10.0) as client:
            response = client.post(settings.azure_logic_app_webhook_url, json=payload)
            response.raise_for_status()
            logger.info(f"Logic App webhook triggered successfully for alert {alert.alert_id}")

    except Exception as e:
        logger.error(f"Failed to trigger Logic App webhook: {e}")


def should_generate_alert(risk_percentage: float) -> bool:
    """Check if an alert should be generated based on risk threshold."""
    return risk_percentage > 70.0
