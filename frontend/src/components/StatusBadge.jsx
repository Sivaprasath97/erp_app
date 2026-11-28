const STATUS_STYLES = {
  Completed: 'bg-tertiary-container text-on-tertiary-container',
  Processing: 'bg-primary-container text-on-primary-fixed-variant',
  Failed: 'bg-error-container text-on-error-container'
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] || 'bg-secondary-container text-secondary'
      }`}
    >
      {status}
    </span>
  );
}
