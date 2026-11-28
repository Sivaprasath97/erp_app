import { useEffect } from 'react';

/**
 * Accessible, mobile-friendly modal. On small screens it becomes a bottom sheet
 * and its body scrolls, so long forms stay usable with the on-screen keyboard open.
 */
export default function Modal({ title, onClose, children, maxWidth = 'max-w-md' }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/40 flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`bg-surface w-full ${maxWidth} border border-outline-variant shadow-xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-outline-variant mb-4">
          <h2 className="text-base font-semibold text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-secondary hover:text-on-surface"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
