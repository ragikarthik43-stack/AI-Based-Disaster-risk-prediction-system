-- ============================================
-- Seed Data for Development
-- ============================================

-- Admin user (password: Admin@123)
-- Hash generated with bcrypt
INSERT INTO users (username, email, password_hash, role)
VALUES ('admin', 'admin@disasterrisk.com', '$2b$12$LJ3m4ys3GZxkFM.N0KCYMeYYMHFwGcOJx9U.WG0bGvHHZxj2YKhZi', 'admin');

-- Demo user (password: Demo@123)
INSERT INTO users (username, email, password_hash, role)
VALUES ('demo', 'demo@disasterrisk.com', '$2b$12$LJ3m4ys3GZxkFM.N0KCYMeYYMHFwGcOJx9U.WG0bGvHHZxj2YKhZi', 'user');

-- Sample Flood Predictions
INSERT INTO flood_predictions (user_id, rainfall, humidity, river_water_level, temperature, risk_percentage, risk_level, location)
VALUES
    (1, 250.5, 85.2, 8.5, 32.0, 82.5, 'High', 'Visakhapatnam'),
    (1, 120.0, 70.0, 5.2, 28.5, 52.3, 'Medium', 'Chennai'),
    (1, 45.0, 55.0, 2.1, 25.0, 22.8, 'Low', 'Hyderabad'),
    (1, 300.0, 90.0, 10.5, 30.0, 91.2, 'High', 'Mumbai'),
    (1, 180.0, 78.0, 6.8, 29.0, 65.7, 'Medium', 'Kolkata');

-- Sample Cyclone Predictions
INSERT INTO cyclone_predictions (user_id, wind_speed, atmospheric_pressure, humidity, sea_surface_temperature, risk_percentage, risk_level, location)
VALUES
    (1, 180.0, 950.0, 88.0, 30.5, 76.4, 'High', 'Visakhapatnam'),
    (1, 90.0, 990.0, 72.0, 28.0, 45.2, 'Medium', 'Chennai'),
    (1, 40.0, 1010.0, 60.0, 26.5, 18.5, 'Low', 'Goa'),
    (1, 220.0, 930.0, 92.0, 31.0, 88.9, 'High', 'Puri'),
    (1, 120.0, 975.0, 80.0, 29.0, 58.3, 'Medium', 'Paradip');

-- Sample Alerts
INSERT INTO alerts (user_id, alert_type, risk_level, risk_percentage, message)
VALUES
    (1, 'flood', 'High', 82.5, 'High flood risk detected in Visakhapatnam. Rainfall: 250.5mm, River Level: 8.5m. Immediate precautions recommended.'),
    (1, 'cyclone', 'High', 76.4, 'High cyclone risk detected near Visakhapatnam. Wind Speed: 180 km/h, Pressure: 950 hPa. Evacuations may be necessary.'),
    (1, 'flood', 'High', 91.2, 'Critical flood risk in Mumbai. Rainfall: 300mm, River Level: 10.5m. Emergency response activated.'),
    (1, 'cyclone', 'High', 88.9, 'Severe cyclone warning for Puri. Wind Speed: 220 km/h. Immediate evacuation recommended.');
