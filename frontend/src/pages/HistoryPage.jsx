/**
 * Prediction History Page
 * =======================
 * Tabbed view with sortable, filterable data tables.
 */

import { useState, useEffect, useCallback } from 'react';
import { historyAPI } from '../services/api';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';
import { HiOutlineClock, HiOutlineFunnel, HiOutlineArrowDownTray } from 'react-icons/hi2';

export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [riskFilter, setRiskFilter] = useState('');
  const [data, setData] = useState({ items: [], total: 0, page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 20, prediction_type: activeTab };
      if (riskFilter) params.risk_level = riskFilter;
      const response = await historyAPI.getHistory(params);
      setData(response.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [activeTab, riskFilter, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHistory();
  }, [fetchHistory]);

  const exportCSV = () => {
    if (!data.items.length) return;
    const headers = Object.keys(data.items[0]).join(',');
    const rows = data.items.map(item => Object.values(item).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prediction_history_${activeTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const floodColumns = [
    { key: 'location', label: 'Location' },
    { key: 'rainfall', label: 'Rainfall (mm)', render: (v) => v?.toFixed(1) },
    { key: 'humidity', label: 'Humidity (%)', render: (v) => v?.toFixed(1) },
    { key: 'river_water_level', label: 'River Level (m)', render: (v) => v?.toFixed(1) },
    { key: 'temperature', label: 'Temp (°C)', render: (v) => v?.toFixed(1) },
    {
      key: 'risk_percentage',
      label: 'Risk %',
      render: (v) => <span className="font-semibold">{v?.toFixed(1)}%</span>,
    },
    {
      key: 'risk_level',
      label: 'Level',
      render: (v) => <span className={`risk-badge risk-badge-${v?.toLowerCase()}`}>{v}</span>,
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (v) => new Date(v).toLocaleDateString(),
    },
  ];

  const cycloneColumns = [
    { key: 'location', label: 'Location' },
    { key: 'wind_speed', label: 'Wind (km/h)', render: (v) => v?.toFixed(1) },
    { key: 'atmospheric_pressure', label: 'Pressure (hPa)', render: (v) => v?.toFixed(0) },
    { key: 'humidity', label: 'Humidity (%)', render: (v) => v?.toFixed(1) },
    { key: 'sea_surface_temperature', label: 'SST (°C)', render: (v) => v?.toFixed(1) },
    {
      key: 'risk_percentage',
      label: 'Risk %',
      render: (v) => <span className="font-semibold">{v?.toFixed(1)}%</span>,
    },
    {
      key: 'risk_level',
      label: 'Level',
      render: (v) => <span className={`risk-badge risk-badge-${v?.toLowerCase()}`}>{v}</span>,
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (v) => new Date(v).toLocaleDateString(),
    },
  ];

  const allColumns = [
    { key: 'type', label: 'Type', render: (v) => (
      <span className={`text-xs font-semibold uppercase ${v === 'flood' ? 'text-cyan-400' : 'text-purple-400'}`}>
        {v === 'flood' ? '🌊 Flood' : '🌀 Cyclone'}
      </span>
    )},
    { key: 'location', label: 'Location' },
    {
      key: 'risk_percentage',
      label: 'Risk %',
      render: (v) => <span className="font-semibold">{v?.toFixed(1)}%</span>,
    },
    {
      key: 'risk_level',
      label: 'Level',
      render: (v) => <span className={`risk-badge risk-badge-${v?.toLowerCase()}`}>{v}</span>,
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (v) => new Date(v).toLocaleString(),
    },
  ];

  const columns = activeTab === 'flood' ? floodColumns : activeTab === 'cyclone' ? cycloneColumns : allColumns;

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <HiOutlineClock className="w-8 h-8 text-blue-400" />
            <span className="gradient-text">Prediction History</span>
          </h1>
          <p className="page-subtitle mb-0">View and analyze past predictions</p>
        </div>
        <button onClick={exportCSV} className="btn-primary mt-4 sm:mt-0">
          <HiOutlineArrowDownTray className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex bg-white/5 rounded-xl p-1">
          {['all', 'flood', 'cyclone'].map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setPage(1); }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab === 'all' ? '📊 All' : tab === 'flood' ? '🌊 Flood' : '🌀 Cyclone'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <HiOutlineFunnel className="w-4 h-4 text-gray-500" />
          <select
            value={riskFilter}
            onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}
            className="input-field w-auto py-2 px-4 text-sm"
          >
            <option value="">All Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card p-6">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <DataTable columns={columns} data={data.items} emptyMessage="No predictions found" />

            {/* Pagination */}
            {data.total_pages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
                <p className="text-sm text-gray-500">
                  Page {data.page} of {data.total_pages} ({data.total} total)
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
                    onClick={() => setPage(Math.min(data.total_pages, page + 1))}
                    disabled={page >= data.total_pages}
                    className="px-4 py-2 text-sm bg-white/5 rounded-lg text-gray-400 hover:text-white disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
