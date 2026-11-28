import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { apiFetch, isAbortError } from '../lib/api';
import StatusBadge from '../components/StatusBadge';

const INITIAL_STATS = {
  totalReports: 0,
  completedReports: 0,
  processingReports: 0,
  pendingReports: 0,
  totalDownloads: 0,
  dataAccuracy: '99.8%',
  avgGenTime: '1.4s'
};

export default function Dashboard() {
  const { user, can } = useAuth();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(() => new Date());
  const abortRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      // Only the 5 most recent reports are needed here - don't download the whole collection.
      const [reportsRes, statsRes] = await Promise.allSettled([
        apiFetch('/api/reports', { query: { limit: 5 }, signal: controller.signal }),
        apiFetch('/api/reports/stats', { signal: controller.signal })
      ]);
      if (controller.signal.aborted) return;

      if (reportsRes.status === 'fulfilled') setReports(reportsRes.value.data);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      setLastRefreshed(new Date());
    } catch (err) {
      if (!isAbortError(err)) console.error('Error fetching dashboard data:', err);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    return () => abortRef.current && abortRef.current.abort();
  }, [fetchData]);

  const kpis = [
    { title: 'Total Reports', value: stats.totalReports, change: '+12.4%', sub: 'Atlas cloud inventory' },
    { title: 'Completed Reports', value: stats.completedReports, change: 'Active', sub: 'Ready for consumption' },
    { title: 'Average Gen Time', value: stats.avgGenTime, change: '-18.0%', sub: 'Sub-second pipeline SLA' },
    {
      title: 'Processing Queue',
      value: stats.processingReports + stats.pendingReports,
      change: 'Normal',
      sub: `${stats.processingReports} running, ${stats.pendingReports} pending`
    },
    { title: 'Data Accuracy', value: stats.dataAccuracy, change: '+0.1%', sub: 'Automated test suite' },
    { title: 'Total Downloads', value: stats.totalDownloads, change: 'Metrics', sub: 'Export operations logged' }
  ];

  return (
    <div className="flex flex-col w-full">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-on-surface">Executive Dashboard</h1>
            <span className="px-2 py-0.5 text-xs font-mono font-medium bg-primary-container text-on-primary-container">
              ATLAS-CONNECTED
            </span>
          </div>
          <p className="text-xs text-secondary flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono">
            <span>Welcome back, {user && user.name}</span>
            <span className="hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1 text-tertiary">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
              Synced at {lastRefreshed.toLocaleTimeString()}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="h-10 px-3.5 bg-surface-container border border-outline-variant flex items-center gap-2 text-xs font-medium text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <span className={`material-symbols-outlined text-[16px] text-secondary ${loading ? 'animate-spin' : ''}`}>
              sync
            </span>
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          {can('viewReports') && (
            <Link
              to="/reports"
              className="h-10 px-4 bg-primary text-on-primary flex items-center gap-2 text-xs font-semibold hover:bg-on-primary-fixed-variant transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Manage Reports</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        {kpis.map((kpi) => (
          <div
            key={kpi.title}
            className="bg-surface-container p-3 sm:p-4 flex flex-col justify-between border border-outline-variant hover:bg-surface-container-high transition-colors min-w-0"
          >
            <div className="flex flex-wrap items-start justify-between gap-1">
              <span className="text-[11px] sm:text-xs text-secondary uppercase font-medium tracking-wide">
                {kpi.title}
              </span>
              <span className="text-[11px] font-medium text-tertiary bg-tertiary-container/30 px-1.5 py-0.5">
                {kpi.change}
              </span>
            </div>
            <div className="my-2 sm:my-3">
              <span className="text-2xl sm:text-3xl font-light tracking-tight text-on-surface">{String(kpi.value)}</span>
            </div>
            <span className="text-[11px] text-secondary font-mono truncate">{kpi.sub}</span>
          </div>
        ))}
      </div>

      {/* Recent Reports Table */}
      <div className="bg-surface border border-outline-variant">
        <div className="p-4 border-b border-outline-variant flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2">
            <h2 className="text-sm font-semibold text-on-surface">Recent Enterprise Reports</h2>
            <span className="text-xs text-secondary font-mono">({reports.length} loaded)</span>
          </div>
          {can('viewReports') && (
            <Link to="/reports" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 shrink-0">
              <span>View All</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container text-secondary font-semibold uppercase tracking-wider border-b border-outline-variant">
              <tr>
                <th className="py-3 px-4">Report ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4 hidden md:table-cell">Category</th>
                <th className="py-3 px-4 hidden lg:table-cell">Period</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right hidden sm:table-cell">Downloads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-6 px-4 text-center text-secondary">
                    {loading ? 'Loading...' : 'No reports found. Click “Manage Reports” to create one.'}
                  </td>
                </tr>
              ) : (
                reports.map((row) => (
                  <tr key={row._id || row.reportId} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-primary whitespace-nowrap">{row.reportId}</td>
                    <td className="py-3 px-4 font-medium text-on-surface min-w-[10rem]">{row.reportName}</td>
                    <td className="py-3 px-4 text-secondary hidden md:table-cell">{row.category}</td>
                    <td className="py-3 px-4 text-secondary hidden lg:table-cell">{row.reportingPeriod}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-secondary hidden sm:table-cell">
                      {row.downloadCount || 0}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
