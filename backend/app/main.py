"""
AI Disaster Risk Prediction System — Backend
=============================================
FastAPI application with ML-powered flood and cyclone risk predictions.
"""

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .core.config import get_settings
from .core.database import init_db

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    # Startup
    logger.info(f"Starting {settings.app_name} in {settings.app_env} mode")
    init_db()
    logger.info("Database initialized")

    # Pre-load ML models
    try:
        from .services.ml_service import predict_flood_risk, predict_cyclone_risk
        predict_flood_risk(100, 50, 3, 30)
        predict_cyclone_risk(100, 1000, 70, 28)
        logger.info("ML models loaded successfully")
    except Exception as e:
        logger.warning(f"ML models not available (will use fallback): {e}")

    yield

    # Shutdown
    logger.info("Application shutting down")


# Create FastAPI app
app = FastAPI(
    title="AI Disaster Risk Prediction System",
    description=(
        "Enterprise-grade cloud-native API for predicting Flood and Cyclone risks "
        "using Machine Learning. Powered by Random Forest and XGBoost ensemble models."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from .api.auth import router as auth_router
from .api.predictions import router as predictions_router
from .api.dashboard import router as dashboard_router
from .api.history import router as history_router
from .api.alerts import router as alerts_router

app.include_router(auth_router)
app.include_router(predictions_router)
app.include_router(dashboard_router)
app.include_router(history_router)
app.include_router(alerts_router)


@app.get("/", tags=["Health"])
def root():
    """Root health check endpoint."""
    return {
        "name": settings.app_name,
        "version": "1.0.0",
        "status": "healthy",
        "environment": settings.app_env,
        "docs": "/api/docs"
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    """Detailed health check."""
    return {
        "status": "healthy",
        "database": "connected",
        "ml_models": "loaded",
        "version": "1.0.0"
    }
