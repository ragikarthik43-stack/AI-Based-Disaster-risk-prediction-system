/**
 * Alert Banner Component
 * ======================
 * Matches target UI: type badges (Flood/Cyclone, Critical), gradient background,
 * Mark Read button, risk percentage and timestamp.
 */

import { HiOutlineExclamationTriangle } from 'react-icons/hi2';

export default function AlertBanner({ alert, onMarkRead }) {
  const isFlood = alert.alert_type === 'flood';
  const isHighRisk = alert.risk_level === 'High';

  return (
    <div
      className={`relative p-5 rounded-xl border transition-all duration-300 ${
        alert.is_read
          ? 'bg-white/3 border-white/5 opacity-60'
          : isHighRisk
            ? 'bg-gradient-to-r from-red-900/30 via-pink-900/20 to-purple-900/10 border-red-500/20'
            : 'bg-gradient-to-r from-amber-900/20 to-transparent border-amber-500/15'
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
              isFlood
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
            }`}>
              {isFlood ? '🌊 Flood' : '🌀 Cyclone'}
            </span>
            {isHighRisk && (
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                🔴 Critical
              </span>
            )}
          </div>

          {/* Alert Message */}
          <div className="flex items-start gap-2">
            <HiOutlineExclamationTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-gray-200 leading-relaxed">{alert.message}</p>
          </div>

          {/* Meta */}
          <p className="text-xs text-gray-500 mt-2">
            Risk: {alert.risk_percentage}% • {new Date(alert.created_at).toLocaleString()}
          </p>
        </div>

        {/* Mark Read */}
        {!alert.is_read && onMarkRead && (
          <button
            onClick={() => onMarkRead(alert.alert_id)}
            className="flex-shrink-0 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm text-gray-400 hover:text-white transition-all border border-white/5 hover:border-white/10"
          >
            Mark Read
          </button>
        )}
      </div>
    </div>
  );
}

export function AlertStats({ total, unread }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-400">{total} alerts</span>
      {unread > 0 && (
        <span className="px-2 py-0.5 text-[11px] font-semibold bg-red-500/20 text-red-400 rounded-full">
          {unread} new
        </span>
      )}
    </div>
  );
}
