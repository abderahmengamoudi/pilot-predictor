import { useState, useEffect } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

let toastId = 0;
const listeners = new Set();

export function toast(message, type = "success") {
  const id = ++toastId;
  listeners.forEach((fn) => fn({ id, message, type }));
  setTimeout(() => {
    listeners.forEach((fn) => fn({ id, dismiss: true }));
  }, 4000);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (t) => {
      if (t.dismiss) {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      } else {
        setToasts((prev) => [...prev, t]);
      }
    };
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  const dismiss = (id) => setToasts((prev) => prev.filter((x) => x.id !== id));

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-3 px-4 py-3 rounded-[var(--radius-md)] border animate-slide-in min-w-[280px]"
          style={{
            background: "var(--color-surface)",
            borderColor: t.type === "success" ? "var(--color-risk-low)" : "var(--color-risk-high)",
          }}
        >
          {t.type === "success" ? (
            <CheckCircle size={16} className="text-[var(--color-risk-low)] shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-[var(--color-risk-high)] shrink-0" />
          )}
          <span className="text-sm text-[var(--color-text)] flex-1">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="text-[var(--color-text-dim)] hover:text-[var(--color-text)]">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}