-- ============================================
-- AI Disaster Risk Prediction System
-- Database Schema for Azure SQL / SQLite
-- ============================================

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Flood Predictions Table
CREATE TABLE IF NOT EXISTS flood_predictions (
    prediction_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    rainfall FLOAT NOT NULL,
    humidity FLOAT NOT NULL,
    river_water_level FLOAT NOT NULL,
    temperature FLOAT NOT NULL,
    risk_percentage FLOAT NOT NULL,
    risk_level VARCHAR(10) NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High')),
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Cyclone Predictions Table
CREATE TABLE IF NOT EXISTS cyclone_predictions (
    prediction_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    wind_speed FLOAT NOT NULL,
    atmospheric_pressure FLOAT NOT NULL,
    humidity FLOAT NOT NULL,
    sea_surface_temperature FLOAT NOT NULL,
    risk_percentage FLOAT NOT NULL,
    risk_level VARCHAR(10) NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High')),
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
    alert_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('flood', 'cyclone')),
    risk_level VARCHAR(10) NOT NULL,
    risk_percentage FLOAT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_flood_user ON flood_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_flood_created ON flood_predictions(created_at);
CREATE INDEX IF NOT EXISTS idx_cyclone_user ON cyclone_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_cyclone_created ON cyclone_predictions(created_at);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at);
CREATE INDEX IF NOT EXISTS idx_alerts_read ON alerts(is_read);
