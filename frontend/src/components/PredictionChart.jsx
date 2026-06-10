/**
 * Prediction Chart Component
 * ==========================
 * Chart.js wrapper for dashboard visualization.
 */

import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        font: { family: 'Inter', size: 12 },
        padding: 16,
      },
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      cornerRadius: 8,
      padding: 12,
      titleFont: { family: 'Inter', weight: '600' },
      bodyFont: { family: 'Inter' },
    },
  },
  scales: {
    x: {
      ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
      grid: { color: 'rgba(255,255,255,0.04)' },
    },
    y: {
      ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
      grid: { color: 'rgba(255,255,255,0.04)' },
    },
  },
};

export function TrendChart({ chartData }) {
  const labels = chartData?.map(d => d.label) || [];
  const floodData = chartData?.map(d => d.flood_risk) || [];
  const cycloneData = chartData?.map(d => d.cyclone_risk) || [];

  const data = {
    labels,
    datasets: [
      {
        label: 'Flood Risk %',
        data: floodData,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#06b6d4',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Cyclone Risk %',
        data: cycloneData,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#8b5cf6',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    ...chartDefaults,
    plugins: {
      ...chartDefaults.plugins,
      title: {
        display: true,
        text: 'Risk Trend Analysis',
        color: '#f1f5f9',
        font: { family: 'Inter', size: 14, weight: '600' },
        padding: { bottom: 16 },
      },
    },
    scales: {
      ...chartDefaults.scales,
      y: { ...chartDefaults.scales.y, min: 0, max: 100 },
    },
  };

  return (
    <div style={{ height: '300px' }}>
      <Line data={data} options={options} />
    </div>
  );
}

export function RiskDistributionChart({ distribution, type = 'flood' }) {
  const colors = {
    low: { bg: 'rgba(16, 185, 129, 0.8)', border: '#10b981' },
    medium: { bg: 'rgba(245, 158, 11, 0.8)', border: '#f59e0b' },
    high: { bg: 'rgba(239, 68, 68, 0.8)', border: '#ef4444' },
  };

  const data = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [{
      data: [distribution?.low || 0, distribution?.medium || 0, distribution?.high || 0],
      backgroundColor: [colors.low.bg, colors.medium.bg, colors.high.bg],
      borderColor: [colors.low.border, colors.medium.border, colors.high.border],
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 10,
        },
      },
      title: {
        display: true,
        text: `${type === 'flood' ? '🌊 Flood' : '🌀 Cyclone'} Risk Distribution`,
        color: '#f1f5f9',
        font: { family: 'Inter', size: 14, weight: '600' },
        padding: { bottom: 8 },
      },
    },
    cutout: '65%',
  };

  return (
    <div style={{ height: '250px' }}>
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function PredictionBarChart({ floodPredictions, cyclonePredictions }) {
  const labels = floodPredictions?.slice(0, 8).map((_, i) => `#${i + 1}`) || [];

  const data = {
    labels,
    datasets: [
      {
        label: 'Flood Risk',
        data: floodPredictions?.slice(0, 8).map(p => p.risk_percentage) || [],
        backgroundColor: 'rgba(6, 182, 212, 0.7)',
        borderColor: '#06b6d4',
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: 'Cyclone Risk',
        data: cyclonePredictions?.slice(0, 8).map(p => p.risk_percentage) || [],
        backgroundColor: 'rgba(139, 92, 246, 0.7)',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    ...chartDefaults,
    plugins: {
      ...chartDefaults.plugins,
      title: {
        display: true,
        text: 'Recent Predictions Comparison',
        color: '#f1f5f9',
        font: { family: 'Inter', size: 14, weight: '600' },
        padding: { bottom: 16 },
      },
    },
    scales: {
      ...chartDefaults.scales,
      y: { ...chartDefaults.scales.y, min: 0, max: 100 },
    },
  };

  return (
    <div style={{ height: '300px' }}>
      <Bar data={data} options={options} />
    </div>
  );
}
