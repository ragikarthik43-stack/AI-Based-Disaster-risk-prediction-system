/**
 * Alerts Page
 * ===========
 * Matches target UI: stat summary cards, filter dropdown, alert items with badges.
 */

import { useState, useEffect, useCallback } from 'react';
import { alertsAPI } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import toast from 'react-hot-toast';
import { HiOutlineBellAlert, HiOutlineCheckCircle } from 'react-icons/hi2';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState({ items: [], total: 0, page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  // eslint-disable-next-line no-unused-vars
  const [readFilter, setReadFilter] = useState('');
  const [page, setPage] = useState(1);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 20 };
      if (typeFilter) params.alert_type = typeFilter;
      if (readFilter !== '') params.is_read = readFilter === 'true';
      const response = await alertsAPI.getAlerts(params);
      setAlerts(response.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, readFilter, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAlerts();
  }, [fetchAlerts]);

  const handleMarkRead = async (alertId) => {
    try {
      await alertsAPI.markRead(alertId);
      fetchAlerts();
      toast.success('Alert marked as read');
    } catch (err) {
      console.error(err);
      toast.error('Failed to update alert');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await alertsAPI.markAllRead();
      fetchAlerts();
      toast.success('All alerts marked as read');
    } catch (err) {
      console.error(err);
      toast.error('Failed to update alerts');
    }
  };

  const unreadCount = alerts.items.filter(a => !a.is_read).length;

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <HiOutlineBellAlert className="w-7 h-7 text-red-400" />
            <span className="gradient-text">Alerts</span>
          </h1>
          <p className="page-subtitle mb-0">High-risk disaster alerts and notifications</p>
        </div>
        <button onClick={handleMarkAllRead} className="btn-primary mt-4 sm:mt-0">
          <HiOutlineCheckCircle className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">TOTAL ALERTS</p>
            <p className="text-3xl font-bold text-white">{alerts.total}</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">UNREAD</p>
            <p className="text-3xl font-bold text-purple-400">{unreadCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">FILTER</p>
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              className="input-field w-full py-2 px-3 text-sm mt-1"
            >
              <option value="">All Types</option>
              <option value="flood">🌊 Flood</option>
              <option value="cyclone">🌀 Cyclone</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alert List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
        </div>
      ) : alerts.items.length > 0 ? (
        <div className="space-y-3">
          {alerts.items.map((alert) => (
            <AlertBanner key={alert.alert_id} alert={alert} onMarkRead={handleMarkRead} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-16 text-center">
          <div className="text-5xl mb-4 opacity-30">🔔</div>
          <h3 className="text-lg font-semibold text-gray-400 mb-2">No Alerts</h3>
          <p className="text-sm text-gray-500">Alerts will appear here when risk levels exceed 70%</p>
        </div>
      )}

      {/* Pagination */}
      {alerts.total_pages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-500">
            Page {alerts.page} of {alerts.total_pages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="px-4 py-2 text-sm bg-white/5 rounded-lg text-gray-400 hover:text-white disabled:opacity-30"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(Math.min(alerts.total_pages, page + 1))}
              disabled={page >= alerts.total_pages}
              className="px-4 py-2 text-sm bg-white/5 rounded-lg text-gray-400 hover:text-white disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
