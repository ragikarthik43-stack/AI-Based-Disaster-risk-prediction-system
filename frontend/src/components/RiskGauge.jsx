/**
 * Risk Gauge Component
 * ====================
 * Animated circular gauge showing risk percentage with color transitions.
 */

import { useEffect, useState } from 'react';

export default function RiskGauge({ percentage = 0, label = 'Risk', size = 180, type = 'flood' }) {
  const [animatedPercentage, setAnimatedPercentage] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPercentage(percentage), 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedPercentage / 100) * circumference;

  const getRiskColor = (pct) => {
    if (pct < 40) return { stroke: '#10b981', glow: 'rgba(16, 185, 129, 0.3)', text: '#34d399', label: 'Low' };
    if (pct < 70) return { stroke: '#f59e0b', glow: 'rgba(245, 158, 11, 0.3)', text: '#fbbf24', label: 'Medium' };
    return { stroke: '#ef4444', glow: 'rgba(239, 68, 68, 0.3)', text: '#f87171', label: 'High' };
  };

  const risk = getRiskColor(animatedPercentage);
  const typeIcon = type === 'flood' ? '🌊' : '🌀';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={risk.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: 'stroke-dashoffset 1.5s ease-in-out, stroke 0.5s ease',
              filter: `drop-shadow(0 0 8px ${risk.glow})`,
            }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl mb-1">{typeIcon}</span>
          <span
            className="text-3xl font-bold transition-colors duration-500"
            style={{ color: risk.text }}
          >
            {Math.round(animatedPercentage)}%
          </span>
          <span
            className="text-xs font-semibold uppercase tracking-wider mt-1 transition-colors duration-500"
            style={{ color: risk.text }}
          >
            {risk.label}
          </span>
        </div>
      </div>

      <p className="text-sm font-medium text-gray-400">{label}</p>
    </div>
  );
}
