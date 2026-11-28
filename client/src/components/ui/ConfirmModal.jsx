import { useEffect, useRef } from 'react';
import { Trash2, AlertTriangle, Info } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      modalRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const variants = {
    danger: {
      btn: 'bg-red-600 hover:bg-red-700 text-white',
      icon: 'text-red-500',
      iconBg: 'bg-red-50',
    },
    // ISS-069: amber-400 with amber-950 achieves 9.8:1 contrast ratio, replacing low-contrast white on amber-500 (2.15:1)
    warning: {
      btn: 'bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold',
      icon: 'text-amber-700',
      iconBg: 'bg-amber-100',
    },
    info: {
      btn: 'bg-blue-600 hover:bg-blue-700 text-white',
      icon: 'text-blue-500',
      iconBg: 'bg-blue-50',
    },
  };
  const v = variants[variant] || variants.danger;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
      onKeyDown={e => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${v.iconBg}`}>
            {variant === 'danger' && <Trash2 size={20} className={v.icon} aria-hidden="true" />}
            {variant === 'warning' && <AlertTriangle size={20} className={v.icon} aria-hidden="true" />}
            {variant === 'info' && <Info size={20} className={v.icon} aria-hidden="true" />}
          </div>
          <h3 id="confirm-modal-title" className="text-base font-bold text-gray-900">
            {title}
          </h3>
        </div>

        <p id="confirm-modal-desc" className="mt-3 text-sm text-gray-600 leading-relaxed">
          {message}
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-xl px-4 py-2 text-sm transition-colors disabled:opacity-50 cursor-pointer ${v.btn}`}
          >
            {loading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
