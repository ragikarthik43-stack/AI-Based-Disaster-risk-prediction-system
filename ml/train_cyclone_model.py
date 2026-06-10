"""
Cyclone Risk Prediction Model Training
=======================================
Trains Random Forest and XGBoost models for cyclone risk prediction.

Features:
    - Wind Speed (km/h): 0-300
    - Atmospheric Pressure (hPa): 870-1050
    - Humidity (%): 20-100
    - Sea Surface Temperature (°C): 20-35

Target:
    - Risk Percentage (0-100)
    - Risk Level: Low (<40), Medium (40-70), High (>70)
"""

import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import StandardScaler
import joblib

try:
    from xgboost import XGBRegressor
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False
    print("Warning: XGBoost not installed. Using Random Forest only.")


def generate_cyclone_dataset(n_samples=10000, random_state=42):
    """
    Generate a synthetic but realistic cyclone risk dataset.
    Based on Bay of Bengal cyclone patterns.
    """
    np.random.seed(random_state)

    # Feature generation with uniform distributions to cover all risk scenarios evenly
    wind_speed = np.random.uniform(0, 300, size=n_samples)
    atmospheric_pressure = np.random.uniform(870, 1050, size=n_samples)
    humidity = np.random.uniform(20, 100, size=n_samples)
    sea_surface_temp = np.random.uniform(20, 35, size=n_samples)

    # Realistic risk calculation
    # Low pressure + high wind + warm water + high humidity = high cyclone risk
    pressure_factor = np.maximum(0, (1013 - atmospheric_pressure) / 143) * 100
    wind_factor = (wind_speed / 300) * 100
    sst_factor = np.maximum(0, (sea_surface_temp - 26) / 9) * 100  # SST > 26°C is critical
    humidity_factor = (humidity / 100) * 100

    risk = (
        0.30 * wind_factor +
        0.30 * pressure_factor +
        0.20 * sst_factor +
        0.10 * humidity_factor +
        0.10 * (wind_factor * pressure_factor / 100)  # Interaction: wind + low pressure
    )

    # Add noise and clip
    noise = np.random.normal(0, 3, n_samples)
    risk = (risk + noise).clip(0, 100)

    df = pd.DataFrame({
        'wind_speed': np.round(wind_speed, 2),
        'atmospheric_pressure': np.round(atmospheric_pressure, 2),
        'humidity': np.round(humidity, 2),
        'sea_surface_temperature': np.round(sea_surface_temp, 2),
        'risk_percentage': np.round(risk, 2)
    })

    df['risk_level'] = pd.cut(
        df['risk_percentage'],
        bins=[-1, 40, 70, 101],
        labels=['Low', 'Medium', 'High']
    )

    return df


def train_models(df, model_dir='models'):
    """Train Random Forest and XGBoost models."""
    os.makedirs(model_dir, exist_ok=True)

    feature_cols = ['wind_speed', 'atmospheric_pressure', 'humidity', 'sea_surface_temperature']
    X = df[feature_cols].values
    y = df['risk_percentage'].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    joblib.dump(scaler, os.path.join(model_dir, 'cyclone_scaler.joblib'))
    print("[OK] Scaler saved")

    results = {}

    # --- Random Forest ---
    print("\n" + "=" * 50)
    print("Training Random Forest Model...")
    print("=" * 50)

    rf_model = RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train_scaled, y_train)

    rf_pred = rf_model.predict(X_test_scaled)
    rf_metrics = {
        'MAE': mean_absolute_error(y_test, rf_pred),
        'RMSE': np.sqrt(mean_squared_error(y_test, rf_pred)),
        'R2': r2_score(y_test, rf_pred)
    }
    results['Random Forest'] = rf_metrics

    print(f"  MAE:  {rf_metrics['MAE']:.4f}")
    print(f"  RMSE: {rf_metrics['RMSE']:.4f}")
    print(f"  R²:   {rf_metrics['R2']:.4f}")

    print("\n  Feature Importance:")
    for name, imp in sorted(zip(feature_cols, rf_model.feature_importances_), key=lambda x: -x[1]):
        print(f"    {name}: {imp:.4f}")

    cv_scores = cross_val_score(rf_model, X_train_scaled, y_train, cv=5, scoring='r2')
    print(f"\n  Cross-validation R² (5-fold): {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

    joblib.dump(rf_model, os.path.join(model_dir, 'cyclone_model_rf.joblib'))
    print("  [OK] Random Forest model saved")

    # --- XGBoost ---
    if HAS_XGBOOST:
        print("\n" + "=" * 50)
        print("Training XGBoost Model...")
        print("=" * 50)

        xgb_model = XGBRegressor(
            n_estimators=200,
            max_depth=8,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            n_jobs=-1
        )
        xgb_model.fit(X_train_scaled, y_train)

        xgb_pred = xgb_model.predict(X_test_scaled)
        xgb_metrics = {
            'MAE': mean_absolute_error(y_test, xgb_pred),
            'RMSE': np.sqrt(mean_squared_error(y_test, xgb_pred)),
            'R2': r2_score(y_test, xgb_pred)
        }
        results['XGBoost'] = xgb_metrics

        print(f"  MAE:  {xgb_metrics['MAE']:.4f}")
        print(f"  RMSE: {xgb_metrics['RMSE']:.4f}")
        print(f"  R²:   {xgb_metrics['R2']:.4f}")

        joblib.dump(xgb_model, os.path.join(model_dir, 'cyclone_model_xgb.joblib'))
        print("  [OK] XGBoost model saved")

        # --- Ensemble ---
        print("\n" + "=" * 50)
        print("Ensemble Model (Weighted Average)...")
        print("=" * 50)

        ensemble_pred = 0.5 * rf_pred + 0.5 * xgb_pred
        ensemble_metrics = {
            'MAE': mean_absolute_error(y_test, ensemble_pred),
            'RMSE': np.sqrt(mean_squared_error(y_test, ensemble_pred)),
            'R2': r2_score(y_test, ensemble_pred)
        }
        results['Ensemble'] = ensemble_metrics

        print(f"  MAE:  {ensemble_metrics['MAE']:.4f}")
        print(f"  RMSE: {ensemble_metrics['RMSE']:.4f}")
        print(f"  R²:   {ensemble_metrics['R2']:.4f}")

    return results


def main():
    print("=" * 60)
    print("  CYCLONE RISK PREDICTION MODEL TRAINING")
    print("=" * 60)

    print("\nGenerating synthetic cyclone dataset...")
    df = generate_cyclone_dataset(n_samples=10000)

    os.makedirs('data', exist_ok=True)
    df.to_csv('data/cyclone_data.csv', index=False)
    print(f"[OK] Dataset saved: {len(df)} samples")
    print(f"  Risk distribution:")
    print(f"    Low:    {(df['risk_level'] == 'Low').sum()} ({(df['risk_level'] == 'Low').mean()*100:.1f}%)")
    print(f"    Medium: {(df['risk_level'] == 'Medium').sum()} ({(df['risk_level'] == 'Medium').mean()*100:.1f}%)")
    print(f"    High:   {(df['risk_level'] == 'High').sum()} ({(df['risk_level'] == 'High').mean()*100:.1f}%)")

    results = train_models(df)

    print("\n" + "=" * 60)
    print("  TRAINING COMPLETE — SUMMARY")
    print("=" * 60)
    for model_name, metrics in results.items():
        print(f"\n  {model_name}:")
        for metric, value in metrics.items():
            print(f"    {metric}: {value:.4f}")

    print("\nModel artifacts saved in ./models/")
    print("Dataset saved in ./data/cyclone_data.csv")


if __name__ == '__main__':
    main()
