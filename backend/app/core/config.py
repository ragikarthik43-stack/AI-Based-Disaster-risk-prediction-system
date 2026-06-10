"""
Application Configuration
=========================
Pydantic Settings for managing environment variables.
Supports Azure Key Vault integration for production secrets.
"""

import os
from typing import Optional
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Application
    app_name: str = "DisasterRiskPredictor"
    app_env: str = "development"
    debug: bool = True
    secret_key: str = "dev-secret-key-change-in-production"

    # Server
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    backend_url: str = "http://localhost:8000"
    frontend_url: str = "http://localhost:5173"

    # Database
    database_url: str = "sqlite:///./disaster_risk.db"

    # JWT
    jwt_secret_key: str = "jwt-dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 7

    # Azure Key Vault
    azure_key_vault_url: Optional[str] = None
    azure_client_id: Optional[str] = None
    azure_client_secret: Optional[str] = None
    azure_tenant_id: Optional[str] = None

    # Azure Blob Storage
    azure_storage_connection_string: Optional[str] = None
    azure_storage_container_name: str = "ml-models"

    # Azure ML
    azure_ml_flood_endpoint: Optional[str] = None
    azure_ml_cyclone_endpoint: Optional[str] = None
    azure_ml_api_key: Optional[str] = None

    # Azure Communication / Logic Apps
    azure_communication_connection_string: Optional[str] = None
    azure_logic_app_webhook_url: Optional[str] = None
    alert_email_from: str = "alerts@disasterrisk.com"
    alert_email_to: str = "admin@disasterrisk.com"

    # Azure Application Insights
    applicationinsights_connection_string: Optional[str] = None
    appinsights_instrumentation_key: Optional[str] = None

    # Azure AD
    azure_ad_client_id: Optional[str] = None
    azure_ad_tenant_id: Optional[str] = None

    # ML Model Paths (local)
    flood_model_rf_path: str = "../ml/models/flood_model_rf.joblib"
    flood_model_xgb_path: str = "../ml/models/flood_model_xgb.joblib"
    cyclone_model_rf_path: str = "../ml/models/cyclone_model_rf.joblib"
    cyclone_model_xgb_path: str = "../ml/models/cyclone_model_xgb.joblib"
    flood_scaler_path: str = "../ml/models/flood_scaler.joblib"
    cyclone_scaler_path: str = "../ml/models/cyclone_scaler.joblib"

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    @property
    def is_azure(self) -> bool:
        return self.azure_key_vault_url is not None

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
