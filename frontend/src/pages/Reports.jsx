import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { apiFetch, isAbortError } from '../lib/api';
import useDebouncedValue from '../hooks/useDebouncedValue';
import Modal from '../components/Modal';
import PageLoader from '../components/PageLoader';
import StatusBadge from '../components/StatusBadge';

const categories = ['All', 'Financial', 'Operations', 'Compliance', 'Marketing', 'Sales', 'Human Resources'];
const periods = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annual'];
const statuses = ['Pending', 'Processing', 'Completed', 'Draft', 'Failed'];
const PAGE_SIZE = 24;

const EMPTY_FORM = {
  reportName: '',
  category: 'Financial',
  description: '',
  reportingPeriod: 'Quarterly',
  status: 'Completed'
};

export default function Reports() {
  const { can } = useAuth();
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const abortRef = useRef(null);

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const fetchReports = useCallback(
    async (pageToLoad = 1) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const append = pageToLoad > 1;
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const { data, total: count } = await apiFetch('/api/reports', {
          query: {
            category: selectedCategory,
            status: selectedStatus,
            search: debouncedSearch,
            page: pageToLoad,
            limit: PAGE_SIZE
          },
          signal: controller.signal
        });
        setReports((prev) => (append ? [...prev, ...data] : data));
        setTotal(count ?? data.length);
        setPage(pageToLoad);
      } catch (err) {
        if (isAbortError(err)) return;
        console.error('Error fetching reports:', err);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [selectedCategory, selectedStatus, debouncedSearch]
  );

  useEffect(() => {
    fetchReports(1);
    return () => abortRef.current && abortRef.current.abort();
  }, [fetchReports]);

  const closeModal = useCallback(() => setShowModal(false), []);

  const handleCreateReport = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch('/api/reports', { method: 'POST', body: formData });
      setShowModal(false);
      setFormData(EMPTY_FORM);
      fetchReports(1);
    } catch (err) {
      alert(`Error creating report: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteReport = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete report "${name}"?`)) return;
    try {
      await apiFetch(`/api/reports/${id}`, { method: 'DELETE' });
      setReports((prev) => prev.filter((r) => r._id !== id));
      setTotal((t) => Math.max(t - 1, 0));
    } catch (err) {
      alert(`Error deleting report: ${err.message}`);
    }
  };

  const updateForm = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  const hasMore = reports.length < total;

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight">Reports Management</h1>
          <p className="text-xs text-secondary">Live reporting inventory • Browse, filter, generate, or delete</p>
        </div>
        {can('createReports') && (
          <button
            onClick={() => setShowModal(true)}
            className="h-10 px-4 bg-primary text-on-primary flex items-center justify-center gap-2 text-xs font-semibold hover:bg-on-primary-fixed-variant transition-colors w-full sm:w-auto"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Generate New Report</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface-container p-3 sm:p-4 border border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[18px] text-secondary pointer-events-none">
              search
            </span>
            <input
              type="search"
              placeholder="Search reports by title or ID..."
              aria-label="Search reports"
              className="w-full h-10 sm:h-9 pl-9 pr-3 bg-surface text-sm sm:text-xs border border-outline-variant focus:border-primary outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <select
              aria-label="Filter by category"
              className="h-10 sm:h-9 px-3 bg-surface text-xs border border-outline-variant focus:border-primary outline-none font-medium text-on-surface min-w-0"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              className="h-10 sm:h-9 px-3 bg-surface text-xs border border-outline-variant focus:border-primary outline-none font-medium text-on-surface min-w-0"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <span className="text-xs text-secondary font-mono">
          {loading ? 'Querying...' : `${total} reports found`}
        </span>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <PageLoader label="Loading reports..." />
      ) : reports.length === 0 ? (
        <div className="py-12 bg-surface text-center border border-outline-variant p-6">
          <p className="text-sm font-semibold text-on-surface mb-1">No reports match your filters</p>
          <p className="text-xs text-secondary mb-4">Try clearing your filters or create a new report.</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setSelectedStatus('All');
            }}
            className="px-4 py-2 bg-surface-container border border-outline-variant text-xs font-semibold hover:bg-surface-container-high"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {reports.map((report) => (
              <div
                key={report._id || report.reportId}
                className="bg-surface p-4 sm:p-5 border border-outline-variant flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono text-primary font-semibold truncate">{report.reportId}</span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h3 className="text-sm font-semibold text-on-surface mb-1 line-clamp-1">{report.reportName}</h3>
                  <p className="text-xs text-secondary line-clamp-2 mb-4 leading-relaxed">{report.description}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant text-xs text-secondary">
                  <span className="font-mono text-[11px] truncate">
                    {report.category} • {report.reportingPeriod}
                  </span>
                  {can('deleteReports') && (
                    <button
                      onClick={() => handleDeleteReport(report._id, report.reportName)}
                      className="text-secondary hover:text-error transition-colors p-1.5 -m-1 shrink-0"
                      title="Delete report"
                      aria-label={`Delete report ${report.reportName}`}
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-6">
              <button
                onClick={() => fetchReports(page + 1)}
                disabled={loadingMore}
                className="h-10 px-5 bg-surface-container border border-outline-variant text-xs font-semibold hover:bg-surface-container-high w-full sm:w-auto"
              >
                {loadingMore ? 'Loading...' : `Load more (${reports.length} of ${total})`}
              </button>
            </div>
          )}
        </>
      )}

      {/* Create Report Modal */}
      {showModal && (
        <Modal title="Generate New Report" onClose={closeModal} maxWidth="max-w-lg">
          <form onSubmit={handleCreateReport} className="flex flex-col gap-4 text-xs">
            <div>
              <label htmlFor="reportName" className="block font-medium text-on-surface mb-1">Report Name *</label>
              <input
                id="reportName"
                type="text"
                required
                placeholder="e.g. Q4 Regional Pipeline Conversion Analysis"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none focus:border-primary text-sm sm:text-xs"
                value={formData.reportName}
                onChange={updateForm('reportName')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="category" className="block font-medium text-on-surface mb-1">Category</label>
                <select
                  id="category"
                  className="w-full h-10 sm:h-9 px-2.5 bg-surface-container border border-outline-variant outline-none"
                  value={formData.category}
                  onChange={updateForm('category')}
                >
                  {categories.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="reportingPeriod" className="block font-medium text-on-surface mb-1">Reporting Period</label>
                <select
                  id="reportingPeriod"
                  className="w-full h-10 sm:h-9 px-2.5 bg-surface-container border border-outline-variant outline-none"
                  value={formData.reportingPeriod}
                  onChange={updateForm('reportingPeriod')}
                >
                  {periods.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block font-medium text-on-surface mb-1">Description</label>
              <textarea
                id="description"
                rows="3"
                placeholder="Provide context or summary for this report dataset..."
                className="w-full p-2.5 bg-surface-container border border-outline-variant outline-none focus:border-primary text-sm sm:text-xs"
                value={formData.description}
                onChange={updateForm('description')}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant mt-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2.5 bg-surface-container text-secondary font-semibold hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2.5 bg-primary text-on-primary font-semibold hover:bg-on-primary-fixed-variant"
              >
                {creating ? 'Saving...' : 'Create Report'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
