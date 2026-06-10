/**
 * Flood Prediction Page
 * =====================
 * Matches target UI: preset cards at top with icon+description,
 * gradient range sliders, "Ready to Predict" placeholder.
 */

import { useState } from 'react';
import { predictionAPI } from '../services/api';
import RiskGauge from '../components/RiskGauge';
import toast from 'react-hot-toast';
import { HiOutlineCloudArrowDown, HiOutlineBeaker } from 'react-icons/hi2';

export default function FloodPredictionPage() {
  const [formData, setFormData] = useState({
    rainfall: 150,
    humidity: 65,
    river_water_level: 5,
    temperature: 28,
    location: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [featureImportance, setFeatureImportance] = useState(null);

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await predictionAPI.predictFlood(formData);
      setResult(response.data);
      if (response.data.alert_generated) {
        toast('⚠️ High risk alert generated!', {
          icon: '🌊',
          style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(239,68,68,0.3)' },
        });
      } else {
        toast.success('Prediction complete');
      }

      // Fetch feature importance
      try {
        const fiResp = await predictionAPI.getFeatureImportance('flood');
        setFeatureImportance(fiResp.data);
      } catch (err) {
        console.error(err);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const inputFields = [
    { key: 'rainfall', label: 'Rainfall (mm)', min: 0, max: 500, step: 1, icon: '🌧️', unit: 'mm', description: 'Amount of rainfall' },
    { key: 'humidity', label: 'Humidity (%)', min: 20, max: 100, step: 1, icon: '💧', unit: '%', description: 'Relative humidity' },
    { key: 'river_water_level', label: 'River Water Level (m)', min: 0.5, max: 15, step: 0.1, icon: '🌊', unit: 'm', description: 'Water level in meters' },
    { key: 'temperature', label: 'Temperature (°C)', min: 10, max: 45, step: 0.5, icon: '🔥', unit: '°C', description: 'Ambient temperature' },
  ];

  const presets = [
    { label: 'Clear Day', icon: '☀️', desc: 'Low risk scenario', data: { rainfall: 0, humidity: 40, river_water_level: 2.0, temperature: 32 } },
    { label: 'Moderate Rain', icon: '🌧️', desc: 'Medium risk scenario', data: { rainfall: 250, humidity: 80, river_water_level: 8.0, temperature: 30 } },
    { label: 'Heavy Storm', icon: '⛈️', desc: 'High risk scenario', data: { rainfall: 450, humidity: 95, river_water_level: 14.0, temperature: 35 } },
  ];

  const applyPreset = (presetData) => {
    setFormData({ ...formData, ...presetData });
    toast.success('Scenario applied');
  };

  return (
    <div className="page-container">
      {/* Preset Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {presets.map((preset, i) => (
          <button
            key={i}
            type="button"
            onClick={() => applyPreset(preset.data)}
            className="glass-card p-4 text-left hover:border-cyan-500/30 transition-all duration-300 group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{preset.icon}</span>
              <div>
                <p className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">{preset.label}</p>
                <p className="text-xs text-gray-500">{preset.desc}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="glass-card p-7">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <HiOutlineBeaker className="w-5 h-5 text-cyan-400" />
            Input Parameters
          </h2>

          <form onSubmit={handlePredict} className="space-y-5">
            {inputFields.map((field) => (
              <div key={field.key}>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <span>{field.icon}</span> {field.label}
                  </label>
                  <span className="text-sm font-bold text-cyan-400">
                    {formData[field.key]} {field.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={formData[field.key]}
                  onChange={(e) => setFormData({ ...formData, [field.key]: parseFloat(e.target.value) })}
                  className="gradient-slider"
                  id={`flood-${field.key}`}
                />
                <div className="flex justify-between mt-1.5">
                  <span className="text-[11px] text-gray-500">{field.min} {field.unit}</span>
                  <span className="text-[11px] text-gray-500">{field.max} {field.unit}</span>
                </div>
              </div>
            ))}

            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">📍 Location (optional)</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="input-field"
                placeholder="e.g., Visakhapatnam"
                id="flood-location"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
              id="flood-predict-btn"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <HiOutlineCloudArrowDown className="w-5 h-5" />
                  Predict Flood Risk
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="space-y-6">
          {result ? (
            <>
              {/* Risk Gauge */}
              <div className="glass-card p-8 flex flex-col items-center slide-in-up">
                <RiskGauge
                  percentage={result.risk_percentage}
                  label="Flood Risk Assessment"
                  type="flood"
                  size={200}
                />
                <div className="mt-4 text-center">
                  <span className={`risk-badge risk-badge-${result.risk_level.toLowerCase()} text-base px-6 py-2`}>
                    {result.risk_level} Risk
                  </span>
                </div>
                {result.alert_generated && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
                    <p className="text-sm text-red-400 font-medium">⚠️ Alert generated — Risk exceeds 70%</p>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="glass-card p-6 slide-in-up" style={{ animationDelay: '0.1s' }}>
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Prediction Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Rainfall', value: `${result.rainfall} mm` },
                    { label: 'Humidity', value: `${result.humidity}%` },
                    { label: 'River Level', value: `${result.river_water_level} m` },
                    { label: 'Temperature', value: `${result.temperature}°C` },
                    { label: 'Location', value: result.location || 'N/A' },
                    { label: 'Timestamp', value: new Date(result.created_at).toLocaleString() },
                  ].map((item, i) => (
                    <div key={i} className="p-3 bg-white/3 rounded-lg">
                      <p className="text-[11px] text-gray-500 uppercase tracking-wider">{item.label}</p>
                      <p className="text-sm font-medium text-white mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Feature Importance */}
              {featureImportance && (
                <div className="glass-card p-6 slide-in-up" style={{ animationDelay: '0.2s' }}>
                  <h3 className="text-sm font-semibold text-gray-300 mb-4">Feature Importance</h3>
                  <div className="space-y-3">
                    {Object.entries(featureImportance)
                      .sort(([, a], [, b]) => b - a)
                      .map(([feature, importance]) => (
                        <div key={feature}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-400 capitalize">
                              {feature.replace(/_/g, ' ')}
                            </span>
                            <span className="text-cyan-400 font-medium">
                              {(importance * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-1000"
                              style={{ width: `${importance * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="text-6xl mb-4 opacity-40">🌊</div>
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Ready to Predict</h3>
              <p className="text-sm text-gray-500 max-w-xs">
                Adjust the environmental parameters and click "Predict Flood Risk" to get a risk assessment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
