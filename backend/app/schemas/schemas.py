"""
Pydantic Schemas
================
Request/Response models for API validation.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ============ Auth Schemas ============

class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    user_id: int
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenRefresh(BaseModel):
    refresh_token: str


# ============ Prediction Schemas ============

class FloodPredictionRequest(BaseModel):
    rainfall: float = Field(..., ge=0, le=500, description="Rainfall in mm")
    humidity: float = Field(..., ge=0, le=100, description="Humidity in %")
    river_water_level: float = Field(..., ge=0, le=15, description="River water level in meters")
    temperature: float = Field(..., ge=-10, le=55, description="Temperature in °C")
    location: Optional[str] = Field(None, max_length=255, description="Location name")


class FloodPredictionResponse(BaseModel):
    prediction_id: int
    rainfall: float
    humidity: float
    river_water_level: float
    temperature: float
    risk_percentage: float
    risk_level: str
    location: Optional[str]
    created_at: datetime
    alert_generated: bool = False

    class Config:
        from_attributes = True


class CyclonePredictionRequest(BaseModel):
    wind_speed: float = Field(..., ge=0, le=400, description="Wind speed in km/h")
    atmospheric_pressure: float = Field(..., ge=850, le=1100, description="Atmospheric pressure in hPa")
    humidity: float = Field(..., ge=0, le=100, description="Humidity in %")
    sea_surface_temperature: float = Field(..., ge=15, le=40, description="Sea surface temperature in °C")
    location: Optional[str] = Field(None, max_length=255, description="Location name")


class CyclonePredictionResponse(BaseModel):
    prediction_id: int
    wind_speed: float
    atmospheric_pressure: float
    humidity: float
    sea_surface_temperature: float
    risk_percentage: float
    risk_level: str
    location: Optional[str]
    created_at: datetime
    alert_generated: bool = False

    class Config:
        from_attributes = True


# ============ Alert Schemas ============

class AlertResponse(BaseModel):
    alert_id: int
    alert_type: str
    risk_level: str
    risk_percentage: float
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AlertMarkRead(BaseModel):
    is_read: bool = True


# ============ Dashboard Schemas ============

class DashboardStats(BaseModel):
    total_flood_predictions: int
    total_cyclone_predictions: int
    total_alerts: int
    unread_alerts: int
    avg_flood_risk: float
    avg_cyclone_risk: float
    latest_flood_risk: Optional[float]
    latest_cyclone_risk: Optional[float]
    latest_flood_level: Optional[str]
    latest_cyclone_level: Optional[str]


class ChartDataPoint(BaseModel):
    label: str
    flood_risk: Optional[float] = None
    cyclone_risk: Optional[float] = None


class DashboardResponse(BaseModel):
    stats: DashboardStats
    recent_flood_predictions: List[FloodPredictionResponse]
    recent_cyclone_predictions: List[CyclonePredictionResponse]
    recent_alerts: List[AlertResponse]
    chart_data: List[ChartDataPoint]
    risk_distribution: dict


# ============ History Schemas ============

class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    per_page: int
    total_pages: int


# ============ Admin Schemas ============

class UserAdminResponse(BaseModel):
    user_id: int
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    flood_prediction_count: int = 0
    cyclone_prediction_count: int = 0

    class Config:
        from_attributes = True


class UserRoleUpdate(BaseModel):
    role: str = Field(..., pattern="^(user|admin)$")


class SystemMetrics(BaseModel):
    total_users: int
    total_predictions: int
    total_flood_predictions: int
    total_cyclone_predictions: int
    total_alerts: int
    high_risk_predictions: int
    predictions_today: int
    active_users: int
