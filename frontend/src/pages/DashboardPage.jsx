/**
 * Dashboard Page
 * ==============
 * Matches target UI: 4 stat cards, 2 risk gauge cards with text, trend chart, distribution chart.
 */

import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import RiskGauge from '../components/RiskGauge';
import { TrendChart, RiskDistributionChart } from '../components/PredictionChart';
import AlertBanner from '../components/AlertBanner';
import { alertsAPI } from '../services/api';
import {
  HiOutlineChartBar,
  HiOutlineCloudArrowDown,
  HiOutlineBolt,
  HiOutlineBellAlert,
  HiOutlineExclamationTriangle,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const response = await dashboardAPI.getDashboard();
      setData(response.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, []);

  const handleMarkRead = async (alertId) => {
    try {
      await alertsAPI.markRead(alertId);
      fetchDashboard();
    } catch (err) {
      console.error(err);
      toast.error('Failed to mark alert');
    }
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const totalPredictions = (stats?.total_flood_predictions || 0) + (stats?.total_cyclone_predictions || 0);

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">
          <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="page-subtitle mb-0">Real-time disaster risk assessment overview</p>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'TOTAL PREDICTIONS', value: totalPredictions, icon: HiOutlineChartBar, iconColor: 'text-blue-400', bgGrad: 'from-blue-500/10' },
          { label: 'FLOOD PREDICTIONS', value: stats?.total_flood_predictions || 0, icon: HiOutlineCloudArrowDown, iconColor: 'text-cyan-400', bgGrad: 'from-cyan-500/10' },
          { label: 'CYCLONE PREDICTIONS', value: stats?.total_cyclone_predictions || 0, icon: HiOutlineBolt, iconColor: 'text-purple-400', bgGrad: 'from-purple-500/10' },
          { label: 'ACTIVE ALERTS', value: stats?.unread_alerts || 0, icon: HiOutlineExclamationTriangle, iconColor: 'text-red-400', bgGrad: 'from-red-500/10' },
        ].map((stat, i) => (
          <div key={i} className={`stat-card bg-gradient-to-br ${stat.bgGrad} to-transparent`}>
            <div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
            </div>
            <stat.icon className={`w-7 h-7 ${stat.iconColor} opacity-60`} />
          </div>
        ))}
      </div>

      {/* Risk Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Flood Risk Card */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            <h3 className="text-base font-semibold text-white">Current Flood Risk</h3>
          </div>
          <div className="flex items-center gap-6">
            <RiskGauge
              percentage={stats?.latest_flood_risk || 0}
              label=""
              type="flood"
              size={130}
            />
            <div className="flex-1">
              <p className="text-3xl font-bold text-white mb-1">
                {stats?.latest_flood_level || 'Low'}
              </p>
              <p className="text-sm text-gray-400">Average flood risk level</p>
              <p className="text-sm font-semibold text-gray-300 mt-1">
                {stats?.total_flood_predictions || 0} predictions
              </p>
            </div>
          </div>
        </div>

        {/* Cyclone Risk Card */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
            <h3 className="text-base font-semibold text-white">Current Cyclone Risk</h3>
          </div>
          <div className="flex items-center gap-6">
            <RiskGauge
              percentage={stats?.latest_cyclone_risk || 0}
              label=""
              type="cyclone"
              size={130}
            />
            <div className="flex-1">
              <p className="text-3xl font-bold text-white mb-1">
                {stats?.latest_cyclone_level || 'Low'}
              </p>
              <p className="text-sm text-gray-400">Average cyclone risk level</p>
              <p className="text-sm font-semibold text-gray-300 mt-1">
                {stats?.total_cyclone_predictions || 0} predictions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            📊 Risk Trend Analysis
          </h3>
          <TrendChart chartData={data?.chart_data} />
        </div>
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            📈 Risk Distribution
          </h3>
          <RiskDistributionChart
            distribution={data?.risk_distribution?.flood}
            type="flood"
          />
        </div>
      </div>

      {/* Recent Alerts */}
      {data?.recent_alerts?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <HiOutlineBellAlert className="w-5 h-5 text-red-400" />
            Recent Alerts
          </h2>
          <div className="space-y-3">
            {data.recent_alerts.map((alert) => (
              <AlertBanner key={alert.alert_id} alert={alert} onMarkRead={handleMarkRead} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Predictions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            🌊 Recent Flood Predictions
          </h3>
          <div className="space-y-3">
            {(data?.recent_flood_predictions || []).slice(0, 5).map((pred, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm text-white">{pred.location || 'Unknown Location'}</p>
                  <p className="text-xs text-gray-500">
                    Rain: {pred.rainfall}mm • River: {pred.river_water_level}m
                  </p>
                </div>
                <span className={`risk-badge risk-badge-${pred.risk_level.toLowerCase()}`}>
                  {pred.risk_percentage}%
                </span>
              </div>
            ))}
            {(!data?.recent_flood_predictions || data.recent_flood_predictions.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">No predictions yet</p>
            )}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            🌀 Recent Cyclone Predictions
          </h3>
          <div className="space-y-3">
            {(data?.recent_cyclone_predictions || []).slice(0, 5).map((pred, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm text-white">{pred.location || 'Unknown Location'}</p>
                  <p className="text-xs text-gray-500">
                    Wind: {pred.wind_speed}km/h • Pressure: {pred.atmospheric_pressure}hPa
                  </p>
                </div>
                <span className={`risk-badge risk-badge-${pred.risk_level.toLowerCase()}`}>
                  {pred.risk_percentage}%
                </span>
              </div>
            ))}
            {(!data?.recent_cyclone_predictions || data.recent_cyclone_predictions.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">No predictions yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
