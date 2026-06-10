/**
 * Cyclone Prediction Page
 * =======================
 * Matches target UI with preset cards, gradient sliders, and results panel.
 */

import { useState } from 'react';
import { predictionAPI } from '../services/api';
import RiskGauge from '../components/RiskGauge';
import toast from 'react-hot-toast';
import { HiOutlineBolt, HiOutlineBeaker } from 'react-icons/hi2';

export default function CyclonePredictionPage() {
  const [formData, setFormData] = useState({
    wind_speed: 80,
    atmospheric_pressure: 1000,
    humidity: 70,
    sea_surface_temperature: 28,
    location: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [featureImportance, setFeatureImportance] = useState(null);

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await predictionAPI.predictCyclone(formData);
      setResult(response.data);
      if (response.data.alert_generated) {
        toast('⚠️ High risk alert generated!', {
          icon: '🌀',
          style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(239,68,68,0.3)' },
        });
      } else {
        toast.success('Prediction complete');
      }
      try {
        const fiResp = await predictionAPI.getFeatureImportance('cyclone');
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
    { key: 'wind_speed', label: 'Wind Speed (km/h)', min: 0, max: 300, step: 1, icon: '💨', unit: 'km/h', description: 'Maximum sustained wind speed' },
    { key: 'atmospheric_pressure', label: 'Atmospheric Pressure (hPa)', min: 870, max: 1050, step: 1, icon: '🔽', unit: 'hPa', description: 'Sea-level pressure' },
    { key: 'humidity', label: 'Humidity (%)', min: 20, max: 100, step: 1, icon: '💧', unit: '%', description: 'Relative humidity' },
    { key: 'sea_surface_temperature', label: 'Sea Surface Temperature (°C)', min: 20, max: 35, step: 0.1, icon: '🌊', unit: '°C', description: 'Ocean surface temperature' },
  ];

  const presets = [
    { label: 'Clear Day', icon: '☀️', desc: 'Low risk scenario', data: { wind_speed: 15, atmospheric_pressure: 1015, humidity: 45, sea_surface_temperature: 26 } },
    { label: 'Moderate', icon: '🌧️', desc: 'Medium risk scenario', data: { wind_speed: 160, atmospheric_pressure: 950, humidity: 85, sea_surface_temperature: 30 } },
    { label: 'Heavy Storm', icon: '🌀', desc: 'High risk scenario', data: { wind_speed: 250, atmospheric_pressure: 900, humidity: 95, sea_surface_temperature: 32 } },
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
            className="glass-card p-4 text-left hover:border-purple-500/30 transition-all duration-300 group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{preset.icon}</span>
              <div>
                <p className="text-sm font-semibold text-white group-hover:text-purple-300 transition-colors">{preset.label}</p>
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
            <HiOutlineBeaker className="w-5 h-5 text-purple-400" />
            Input Parameters
          </h2>

          <form onSubmit={handlePredict} className="space-y-5">
            {inputFields.map((field) => (
              <div key={field.key}>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <span>{field.icon}</span> {field.label}
                  </label>
                  <span className="text-sm font-bold text-purple-400">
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
                  id={`cyclone-${field.key}`}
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
                id="cyclone-location"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
              style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
              id="cyclone-predict-btn"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <HiOutlineBolt className="w-5 h-5" />
                  Predict Cyclone Risk
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="space-y-6">
          {result ? (
            <>
              <div className="glass-card p-8 flex flex-col items-center slide-in-up">
                <RiskGauge
                  percentage={result.risk_percentage}
                  label="Cyclone Risk Assessment"
                  type="cyclone"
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

              <div className="glass-card p-6 slide-in-up" style={{ animationDelay: '0.1s' }}>
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Prediction Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Wind Speed', value: `${result.wind_speed} km/h` },
                    { label: 'Pressure', value: `${result.atmospheric_pressure} hPa` },
                    { label: 'Humidity', value: `${result.humidity}%` },
                    { label: 'Sea Surface Temp', value: `${result.sea_surface_temperature}°C` },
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

              {featureImportance && (
                <div className="glass-card p-6 slide-in-up" style={{ animationDelay: '0.2s' }}>
                  <h3 className="text-sm font-semibold text-gray-300 mb-4">Feature Importance</h3>
                  <div className="space-y-3">
                    {Object.entries(featureImportance)
                      .sort(([, a], [, b]) => b - a)
                      .map(([feature, importance]) => (
                        <div key={feature}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-400 capitalize">{feature.replace(/_/g, ' ')}</span>
                            <span className="text-purple-400 font-medium">{(importance * 100).toFixed(1)}%</span>
                          </div>
                          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000"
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
              <div className="text-6xl mb-4 opacity-40">🌀</div>
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Ready to Predict</h3>
              <p className="text-sm text-gray-500 max-w-xs">
                Adjust the meteorological parameters and click "Predict Cyclone Risk" to get a risk assessment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
