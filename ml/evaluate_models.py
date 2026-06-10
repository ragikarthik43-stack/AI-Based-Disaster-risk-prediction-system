"""
Model Evaluation Script
=======================
Evaluates trained flood and cyclone prediction models.
Generates performance metrics and feature importance analysis.
"""

import os
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score, classification_report
from sklearn.model_selection import cross_val_score
import joblib


def evaluate_model(model_path, scaler_path, data_path, feature_cols, model_name):
    """Evaluate a trained model against its dataset."""
    print(f"\n{'=' * 60}")
    print(f"  Evaluating: {model_name}")
    print(f"{'=' * 60}")

    if not os.path.exists(model_path):
        print(f"  ✗ Model not found: {model_path}")
        return None

    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    df = pd.read_csv(data_path)

    X = df[feature_cols].values
    y = df['risk_percentage'].values

    X_scaled = scaler.transform(X)
    y_pred = model.predict(X_scaled)

    metrics = {
        'MAE': mean_absolute_error(y, y_pred),
        'RMSE': np.sqrt(mean_squared_error(y, y_pred)),
        'R2': r2_score(y, y_pred),
        'Max Error': np.max(np.abs(y - y_pred)),
        'Mean Prediction': np.mean(y_pred),
        'Std Prediction': np.std(y_pred),
    }

    print(f"\n  Regression Metrics:")
    for name, val in metrics.items():
        print(f"    {name}: {val:.4f}")

    # Classification evaluation (risk levels)
    def to_risk_level(pct):
        if pct < 40:
            return 'Low'
        elif pct < 70:
            return 'Medium'
        else:
            return 'High'

    y_levels = [to_risk_level(v) for v in y]
    pred_levels = [to_risk_level(v) for v in y_pred]

    print(f"\n  Classification Report (Risk Levels):")
    print(classification_report(y_levels, pred_levels, target_names=['High', 'Low', 'Medium']))

    # Feature importance
    if hasattr(model, 'feature_importances_'):
        print(f"\n  Feature Importance:")
        for name, imp in sorted(zip(feature_cols, model.feature_importances_), key=lambda x: -x[1]):
            bar = '█' * int(imp * 50)
            print(f"    {name:30s} {imp:.4f} {bar}")

    return metrics


def main():
    print("=" * 60)
    print("  MODEL EVALUATION REPORT")
    print("=" * 60)

    flood_features = ['rainfall', 'humidity', 'river_water_level', 'temperature']
    cyclone_features = ['wind_speed', 'atmospheric_pressure', 'humidity', 'sea_surface_temperature']

    models_to_evaluate = [
        ('models/flood_model_rf.joblib', 'models/flood_scaler.joblib', 'data/flood_data.csv', flood_features, 'Flood - Random Forest'),
        ('models/cyclone_model_rf.joblib', 'models/cyclone_scaler.joblib', 'data/cyclone_data.csv', cyclone_features, 'Cyclone - Random Forest'),
    ]

    # Check for XGBoost models
    if os.path.exists('models/flood_model_xgb.joblib'):
        models_to_evaluate.append(
            ('models/flood_model_xgb.joblib', 'models/flood_scaler.joblib', 'data/flood_data.csv', flood_features, 'Flood - XGBoost')
        )
    if os.path.exists('models/cyclone_model_xgb.joblib'):
        models_to_evaluate.append(
            ('models/cyclone_model_xgb.joblib', 'models/cyclone_scaler.joblib', 'data/cyclone_data.csv', cyclone_features, 'Cyclone - XGBoost')
        )

    all_metrics = {}
    for model_path, scaler_path, data_path, features, name in models_to_evaluate:
        metrics = evaluate_model(model_path, scaler_path, data_path, features, name)
        if metrics:
            all_metrics[name] = metrics

    # Summary table
    if all_metrics:
        print(f"\n{'=' * 60}")
        print("  COMPARISON SUMMARY")
        print(f"{'=' * 60}")
        print(f"\n  {'Model':<30s} {'MAE':>8s} {'RMSE':>8s} {'R²':>8s}")
        print(f"  {'-' * 54}")
        for name, m in all_metrics.items():
            print(f"  {name:<30s} {m['MAE']:>8.4f} {m['RMSE']:>8.4f} {m['R2']:>8.4f}")


if __name__ == '__main__':
    main()
