import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch, isAbortError } from '../lib/api';
import PageLoader from '../components/PageLoader';

const PAGE_SIZE = 50;

const formatTimestamp = (ts) => {
  const d = new Date(ts);
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString()}`;
};

export default function ActivityLog() {
  const [activities, setActivities] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const load = useCallback(async (pageToLoad) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const append = pageToLoad > 1;
    if (append) setLoadingMore(true);

    try {
      const { data, total: count } = await apiFetch('/api/activities', {
        query: { page: pageToLoad, limit: PAGE_SIZE },
        signal: controller.signal
      });
      setActivities((prev) => (append ? [...prev, ...data] : data));
      setTotal(count ?? data.length);
      setPage(pageToLoad);
      setError('');
    } catch (err) {
      if (!isAbortError(err)) setError(err.message);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    load(1);
    return () => abortRef.current && abortRef.current.abort();
  }, [load]);

  return (
    <div className="flex flex-col w-full">
      <div className="pb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight">Activity Log & Audit Trail</h1>
        <p className="text-xs text-secondary">Immutable historical record of access events and data transformations</p>
      </div>

      <div className="bg-surface border border-outline-variant">
        <div className="p-4 border-b border-outline-variant font-semibold text-xs text-secondary uppercase tracking-wider">
          Audit Records ({total})
        </div>

        {loading ? (
          <PageLoader label="Loading audit trail..." />
        ) : error ? (
          <p className="p-4 text-xs text-error">{error}</p>
        ) : (
          <ul className="divide-y divide-outline-variant">
            {activities.map((act, index) => (
              <li
                key={act._id || index}
                className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 hover:bg-surface-container-low transition-colors text-xs"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="material-symbols-outlined text-primary text-base shrink-0">info</span>
                  <div className="min-w-0 break-words">
                    <span className="font-semibold text-on-surface mr-2">[{act.activityType}]</span>
                    <span className="text-secondary">{act.description}</span>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-secondary pl-8 sm:pl-0 shrink-0">
                  {formatTimestamp(act.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!loading && activities.length < total && (
        <div className="flex justify-center mt-6">
          <button
            onClick={() => load(page + 1)}
            disabled={loadingMore}
            className="h-10 px-5 bg-surface-container border border-outline-variant text-xs font-semibold hover:bg-surface-container-high w-full sm:w-auto"
          >
            {loadingMore ? 'Loading...' : `Load more (${activities.length} of ${total})`}
          </button>
        </div>
      )}
    </div>
  );
}
