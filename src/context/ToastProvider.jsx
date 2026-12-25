import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { createContext, useCallback, useMemo, useState } from 'react';

export const ToastContext = createContext(null);

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone, message, duration = 3800) => {
      if (!message) return;
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, message }]);
      if (duration > 0) {
        window.setTimeout(() => {
          dismiss(id);
        }, duration);
      }
      return id;
    },
    [dismiss],
  );

  const api = useMemo(
    () => ({
      success: (msg, duration) => pushToast('success', msg, duration),
      error: (msg, duration = 5000) => pushToast('error', msg, duration),
      info: (msg, duration) => pushToast('info', msg, duration),
      dismiss,
    }),
    [pushToast, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toasts.length > 0 && (
        <div className="toast-stack" role="region" aria-label="Notifications" aria-live="polite">
          {toasts.map((item) => {
            const Icon = TOAST_ICONS[item.tone] || Info;
            return (
              <div key={item.id} className={`toast-popup toast-popup--${item.tone}`} role="status">
                <Icon size={18} className="toast-popup__icon" />
                <span className="toast-popup__text">{item.message}</span>
                <button
                  type="button"
                  className="toast-popup__close"
                  onClick={() => dismiss(item.id)}
                  aria-label="Close notification"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}
