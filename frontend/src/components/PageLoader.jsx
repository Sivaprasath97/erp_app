export default function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="py-12 flex justify-center items-center text-xs text-secondary" role="status">
      <span className="material-symbols-outlined animate-spin mr-2">sync</span>
      {label}
    </div>
  );
}
