/**
 * Admin Panel Page
 * ================
 * Matches target UI: Current User card, System Statistics bar chart,
 * System Configuration with tech stack items and green check indicators.
 */

import { useState, useEffect, useCallback } from 'react';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Bar } from 'react-chartjs-2';
import toast from 'react-hot-toast';
import {
  HiOutlineCog6Tooth,
  HiOutlineChartBar,
  HiOutlineWrenchScrewdriver,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [dashData, setDashData] = useState(null);
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      const response = await dashboardAPI.getDashboard();
      setDashData(response.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[80vh]">
        <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  const stats = dashData?.stats;
  const totalPredictions = (stats?.total_flood_predictions || 0) + (stats?.total_cyclone_predictions || 0);
  const highRiskCount = (dashData?.risk_distribution?.flood?.high || 0) + (dashData?.risk_distribution?.cyclone?.high || 0);

  // Bar chart data
  const chartData = {
    labels: ['Total', 'Flood', 'Cyclone', 'High Risk', 'Alerts'],
    datasets: [{
      data: [
        totalPredictions,
        stats?.total_flood_predictions || 0,
        stats?.total_cyclone_predictions || 0,
        highRiskCount,
        stats?.total_alerts || 0,
      ],
      backgroundColor: [
        'rgba(139, 92, 246, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(249, 115, 22, 0.8)',
      ],
      borderColor: [
        '#8b5cf6',
        '#3b82f6',
        '#a855f7',
        '#ef4444',
        '#f97316',
      ],
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'System Overview',
        color: '#f1f5f9',
        font: { family: 'Inter', size: 14, weight: '600' },
        padding: { bottom: 16 },
      },
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' },
      },
      y: {
        ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 }, stepSize: 1 },
        grid: { color: 'rgba(255,255,255,0.04)' },
        beginAtZero: true,
      },
    },
  };

  const configItems = [
    { name: 'Frontend', desc: 'React 18 + Tailwind CSS + Chart.js' },
    { name: 'Backend', desc: 'FastAPI + SQLAlchemy' },
    { name: 'ML Models', desc: 'Random Forest + XGBoost' },
    { name: 'Database', desc: 'SQLite (Dev) / Azure SQL (Prod)' },
    { name: 'Auth', desc: 'JWT + bcrypt' },
  ];

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title flex items-center gap-3">
          <HiOutlineCog6Tooth className="w-7 h-7 text-gray-400" />
          <span className="gradient-text">Admin Panel</span>
        </h1>
        <p className="page-subtitle mb-0">System administration and monitoring</p>
      </div>

      {/* Current User Card */}
      <div className="glass-card p-6 mb-8">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          👤 Current User
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Username', value: user?.username || 'N/A' },
            { label: 'Email', value: user?.email || 'N/A' },
            { label: 'Role', value: user?.role || 'User' },
            { label: 'Status', value: user?.is_active !== false ? 'Active' : 'Inactive' },
          ].map((item, i) => (
            <div key={i} className="p-3 bg-white/3 rounded-lg">
              <p className="text-[11px] text-gray-500 uppercase tracking-wider mb-1">{item.label}</p>
              <p className="text-sm font-semibold text-white capitalize">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* System Stats + Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Statistics */}
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineChartBar className="w-5 h-5 text-blue-400" />
            System Statistics
          </h3>
          <div style={{ height: '280px' }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* System Configuration */}
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineWrenchScrewdriver className="w-5 h-5 text-amber-400" />
            System Configuration
          </h3>
          <div className="space-y-0">
            {configItems.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3.5 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-white">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <HiOutlineCheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
