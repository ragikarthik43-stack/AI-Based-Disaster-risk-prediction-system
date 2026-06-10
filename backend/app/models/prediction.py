"""
Prediction ORM Models
"""

from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from ..core.database import Base


class FloodPrediction(Base):
    __tablename__ = "flood_predictions"

    prediction_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    rainfall = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    river_water_level = Column(Float, nullable=False)
    temperature = Column(Float, nullable=False)
    risk_percentage = Column(Float, nullable=False)
    risk_level = Column(String(10), nullable=False)
    location = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationship
    user = relationship("User", back_populates="flood_predictions")


class CyclonePrediction(Base):
    __tablename__ = "cyclone_predictions"

    prediction_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    wind_speed = Column(Float, nullable=False)
    atmospheric_pressure = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    sea_surface_temperature = Column(Float, nullable=False)
    risk_percentage = Column(Float, nullable=False)
    risk_level = Column(String(10), nullable=False)
    location = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationship
    user = relationship("User", back_populates="cyclone_predictions")
