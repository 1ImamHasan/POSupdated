import { createContext, useContext, useState, useCallback, memo, useEffect, useRef } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle2 size={18} color="#16a34a" aria-hidden="true" />,
  warning: <AlertTriangle size={18} color="#d97706" aria-hidden="true" />,
  error:   <XCircle size={18} color="#dc2626" aria-hidden="true" />,
  info:    <Info size={18} color="#2563eb" aria-hidden="true" />,
};

const STYLES = {
  success: { bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d", bar: "#22c55e" },
  warning: { bg: "#fffbeb", border: "#fde68a", color: "#b45309", bar: "#f59e0b" },
  error:   { bg: "#fef2f2", border: "#fecaca", color: "#b91c1c", bar: "#ef4444" },
  info:    { bg: "#eff6ff", border: "#bfdbfe", color: "#1d4ed8", bar: "#3b82f6" },
};

const ToastItem = memo(function ToastItem({ toast, onRemove }) {
  const [visible, setVisible]   = useState(false);
  const [progress, setProgress] = useState(100);
  const isPausedRef             = useRef(false);
  const remainingTimeRef        = useRef(toast.duration || (toast.type === "error" ? 6000 : 3000));
  const lastTickRef             = useRef(Date.now());
  const style                   = STYLES[toast.type] || STYLES.success;
  const duration                = toast.duration || (toast.type === "error" ? 6000 : 3000);

  useEffect(() => {
    // slide in animation
    const tSlide = setTimeout(() => setVisible(true), 10);
    lastTickRef.current = Date.now();

    const interval = 50;
    const timer = setInterval(() => {
      if (isPausedRef.current) {
        lastTickRef.current = Date.now();
        return;
      }
      const now = Date.now();
      const elapsed = now - lastTickRef.current;
      lastTickRef.current = now;

      remainingTimeRef.current -= elapsed;
      const pct = Math.max(0, (remainingTimeRef.current / duration) * 100);
      setProgress(pct);

      if (remainingTimeRef.current <= 0) {
        clearInterval(timer);
        setVisible(false);
        setTimeout(() => onRemove(toast.id), 250);
      }
    }, interval);

    return () => {
      clearTimeout(tSlide);
      clearInterval(timer);
    };
  }, [duration, onRemove, toast.id]);

  function handleMouseEnter() {
    isPausedRef.current = true;
  }

  function handleMouseLeave() {
    isPausedRef.current = false;
    lastTickRef.current = Date.now();
  }

  function handleFocus() {
    isPausedRef.current = true;
  }

  function handleBlur() {
    isPausedRef.current = false;
    lastTickRef.current = Date.now();
  }

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      aria-live={toast.type === "error" ? "assertive" : "polite"}
      tabIndex={0}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        padding: "12px 14px",
        borderRadius: "14px",
        minWidth: "260px",
        maxWidth: "340px",
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
        color: style.color,
        boxShadow: "0 8px 24px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06)",
        transform: visible ? "translateX(0) scale(1)" : "translateX(100%) scale(0.95)",
        opacity: visible ? 1 : 0,
        transition: "transform 0.28s cubic-bezier(0.34,1.56,0.64,1), opacity 0.25s ease",
        position: "relative",
        overflow: "hidden",
        cursor: "default",
      }}
      onClick={() => onRemove(toast.id)}
    >
      {/* Icon */}
      <span style={{ flexShrink: 0, marginTop: "1px" }}>
        {ICONS[toast.type] || ICONS.success}
      </span>

      {/* Message */}
      <span style={{ fontSize: "13.5px", fontWeight: 500, flex: 1, lineHeight: "1.4" }}>
        {toast.message}
      </span>

      {/* Close button with accessible name */}
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={e => { e.stopPropagation(); onRemove(toast.id); }}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: style.color, opacity: 0.7, padding: "0 0 0 4px",
          fontSize: "16px", lineHeight: 1, flexShrink: 0,
        }}
      >
        ×
      </button>

      {/* Progress bar */}
      <div style={{
        position: "absolute", bottom: 0, left: 0,
        height: "3px", width: `${progress}%`,
        backgroundColor: style.bar,
        transition: "width 50ms linear",
      }} />
    </div>
  );
});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success", duration) => {
    const id = Date.now() + Math.random();
    const effectiveDuration = duration || (type === "error" ? 6000 : 3000);
    setToasts(prev => [...prev, { id, message, type, duration: effectiveDuration }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = {
    success: (msg, d) => addToast(msg, "success", d),
    warning: (msg, d) => addToast(msg, "warning", d),
    error:   (msg, d) => addToast(msg, "error", d),
    info:    (msg, d) => addToast(msg, "info", d),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* ISS-070: Notifications region placed at bottom-20 on mobile to avoid covering the fixed bottom checkout bar */}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-[99999] flex flex-col gap-2.5 pointer-events-none"
      >
        {toasts.map(t => (
          <div key={t.id} style={{ pointerEvents: "auto" }}>
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
