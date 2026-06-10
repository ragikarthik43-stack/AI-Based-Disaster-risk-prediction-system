"""
Flood Risk Prediction Model Training
=====================================
Trains Random Forest and XGBoost models for flood risk prediction.

Features:
    - Rainfall (mm): 0-500
    - Humidity (%): 20-100
    - River Water Level (m): 0-15
    - Temperature (°C): 10-45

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


def generate_flood_dataset(n_samples=10000, random_state=42):
    """
    Generate a synthetic but realistic flood risk dataset.
    Based on Indian meteorological patterns (Bay of Bengal / East Coast).
    """
    np.random.seed(random_state)

    # Feature generation with uniform distributions to cover all risk scenarios evenly
    rainfall = np.random.uniform(0, 500, size=n_samples)
    humidity = np.random.uniform(20, 100, size=n_samples)
    river_water_level = np.random.uniform(0, 15, size=n_samples)
    temperature = np.random.uniform(10, 45, size=n_samples)

    # Realistic risk calculation with non-linear interactions
    risk = (
        0.30 * (rainfall / 500) * 100 +                    # Rainfall is primary factor
        0.15 * (humidity / 100) * 100 +                      # Humidity contributes
        0.35 * (river_water_level / 15) * 100 +             # River level is critical
        0.10 * np.maximum(0, (temperature - 25) / 20) * 100 + # Heat increases evaporation/storms
        0.10 * (rainfall / 500) * (river_water_level / 15) * 100  # Interaction term
    )

    # Add noise and clip
    noise = np.random.normal(0, 3, n_samples)
    risk = (risk + noise).clip(0, 100)

    # Create DataFrame
    df = pd.DataFrame({
        'rainfall': np.round(rainfall, 2),
        'humidity': np.round(humidity, 2),
        'river_water_level': np.round(river_water_level, 2),
        'temperature': np.round(temperature, 2),
        'risk_percentage': np.round(risk, 2)
    })

    # Assign risk levels
    df['risk_level'] = pd.cut(
        df['risk_percentage'],
        bins=[-1, 40, 70, 101],
        labels=['Low', 'Medium', 'High']
    )

    return df


def train_models(df, model_dir='models'):
    """Train Random Forest and XGBoost models."""
    os.makedirs(model_dir, exist_ok=True)

    # Features and target
    feature_cols = ['rainfall', 'humidity', 'river_water_level', 'temperature']
    X = df[feature_cols].values
    y = df['risk_percentage'].values

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Save scaler
    joblib.dump(scaler, os.path.join(model_dir, 'flood_scaler.joblib'))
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

    # Feature importance
    print("\n  Feature Importance:")
    for name, imp in sorted(zip(feature_cols, rf_model.feature_importances_), key=lambda x: -x[1]):
        print(f"    {name}: {imp:.4f}")

    # Cross-validation
    cv_scores = cross_val_score(rf_model, X_train_scaled, y_train, cv=5, scoring='r2')
    print(f"\n  Cross-validation R² (5-fold): {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

    # Save model
    joblib.dump(rf_model, os.path.join(model_dir, 'flood_model_rf.joblib'))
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

        joblib.dump(xgb_model, os.path.join(model_dir, 'flood_model_xgb.joblib'))
        print("  [OK] XGBoost model saved")

        # --- Ensemble test ---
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
    print("  FLOOD RISK PREDICTION MODEL TRAINING")
    print("=" * 60)

    # Generate dataset
    print("\nGenerating synthetic flood dataset...")
    df = generate_flood_dataset(n_samples=10000)

    # Save dataset
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/flood_data.csv', index=False)
    print(f"[OK] Dataset saved: {len(df)} samples")
    print(f"  Risk distribution:")
    print(f"    Low:    {(df['risk_level'] == 'Low').sum()} ({(df['risk_level'] == 'Low').mean()*100:.1f}%)")
    print(f"    Medium: {(df['risk_level'] == 'Medium').sum()} ({(df['risk_level'] == 'Medium').mean()*100:.1f}%)")
    print(f"    High:   {(df['risk_level'] == 'High').sum()} ({(df['risk_level'] == 'High').mean()*100:.1f}%)")

    # Train models
    results = train_models(df)

    print("\n" + "=" * 60)
    print("  TRAINING COMPLETE — SUMMARY")
    print("=" * 60)
    for model_name, metrics in results.items():
        print(f"\n  {model_name}:")
        for metric, value in metrics.items():
            print(f"    {metric}: {value:.4f}")

    print("\nModel artifacts saved in ./models/")
    print("Dataset saved in ./data/flood_data.csv")


if __name__ == '__main__':
    main()
