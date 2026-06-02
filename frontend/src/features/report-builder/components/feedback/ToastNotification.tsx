/**
 * Toast Notification System for Report Builder
 * Displays temporary notifications for validation warnings and success messages
 */

import { useEffect, useState, type CSSProperties } from 'react';

type ToastType = 'warning' | 'success' | 'error' | 'info';

interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
}

interface ToastNotificationProps {
  position?: 'top-right' | 'top-center' | 'top-left' | 'bottom-right' | 'bottom-center' | 'bottom-left';
}

const toastStyles: Record<ToastType, { bg: string; border: string; icon: string }> = {
  warning: {
    bg: 'rgba(255, 152, 0, 0.95)',
    border: '#f57c00',
    icon: '⚠️',
  },
  success: {
    bg: 'rgba(76, 175, 80, 0.95)',
    border: '#388e3c',
    icon: '✓',
  },
  error: {
    bg: 'rgba(244, 67, 54, 0.95)',
    border: '#d32f2f',
    icon: '✕',
  },
  info: {
    bg: 'rgba(33, 150, 243, 0.95)',
    border: '#1976d2',
    icon: 'ℹ',
  },
};

export const showToast = (message: string, type: ToastType = 'info', duration = 3000) => {
  const event = new CustomEvent('report-builder-show-toast', {
    detail: { message, type, duration },
  });
  window.dispatchEvent(event);
};

export const showWarning = (message: string, duration = 3000) => {
  showToast(message, 'warning', duration);
};

export const showSuccess = (message: string, duration = 2000) => {
  showToast(message, 'success', duration);
};

export const showError = (message: string, duration = 4000) => {
  showToast(message, 'error', duration);
};

export const showInfo = (message: string, duration = 3000) => {
  showToast(message, 'info', duration);
};

const ToastNotification = ({ position = 'top-right' }: ToastNotificationProps) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handleShowToast = (event: Event) => {
      const detail = (event as CustomEvent<Partial<ToastMessage>>).detail;
      const message = typeof detail?.message === 'string' ? detail.message.trim() : '';
      if (!message) {
        return;
      }
      const type: ToastType = detail?.type && ['warning', 'success', 'error', 'info'].includes(detail.type)
        ? detail.type
        : 'info';
      const duration = Number.isFinite(detail?.duration)
        ? Math.max(500, Number(detail?.duration))
        : 3000;
      const id = `toast-${Date.now()}-${Math.random()}`;

      setToasts((prev) => [
        ...prev,
        {
          id,
          type,
          message,
          duration,
        },
      ]);

      // Auto-remove after duration
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    };

    window.addEventListener('report-builder-show-toast', handleShowToast);
    return () => window.removeEventListener('report-builder-show-toast', handleShowToast);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getPositionStyles = (): { container: CSSProperties; toast: CSSProperties } => {
    const positions: Record<typeof position, { container: CSSProperties; toast: CSSProperties }> = {
      'top-right': {
        container: {
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'flex-end',
          pointerEvents: 'none',
        },
        toast: {
          pointerEvents: 'auto',
        },
      },
      'top-center': {
        container: {
          position: 'fixed',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'center',
          pointerEvents: 'none',
        },
        toast: {
          pointerEvents: 'auto',
        },
      },
      'top-left': {
        container: {
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'flex-start',
          pointerEvents: 'none',
        },
        toast: {
          pointerEvents: 'auto',
        },
      },
      'bottom-right': {
        container: {
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'flex-end',
          pointerEvents: 'none',
        },
        toast: {
          pointerEvents: 'auto',
        },
      },
      'bottom-center': {
        container: {
          position: 'fixed',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'center',
          pointerEvents: 'none',
        },
        toast: {
          pointerEvents: 'auto',
        },
      },
      'bottom-left': {
        container: {
          position: 'fixed',
          bottom: 16,
          left: 16,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          alignItems: 'flex-start',
          pointerEvents: 'none',
        },
        toast: {
          pointerEvents: 'auto',
        },
      },
    };

    return positions[position];
  };

  const styles = getPositionStyles();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      {toasts.map((toast) => {
        const style = toastStyles[toast.type];
        return (
          <div
            key={toast.id}
            style={{
              ...styles.toast,
              minWidth: 280,
              maxWidth: 420,
              padding: '12px 16px',
              background: style.bg,
              border: `2px solid ${style.border}`,
              borderRadius: 8,
              color: '#ffffff',
              fontSize: 13,
              fontFamily: 'Segoe UI, Tahoma, sans-serif',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              animation: 'toastSlideIn 0.3s ease-out',
              cursor: 'pointer',
            }}
            onClick={() => removeToast(toast.id)}
            title="Click to dismiss"
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>{style.icon}</span>
            <span style={{ flex: 1, wordBreak: 'break-word' }}>{toast.message}</span>
            <button
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                fontSize: 16,
                cursor: 'pointer',
                padding: 0,
                lineHeight: 1,
                opacity: 0.8,
              }}
              onClick={(e) => {
                e.stopPropagation();
                removeToast(toast.id);
              }}
            >
              ×
            </button>
          </div>
        );
      })}
      <style>{`
        @keyframes toastSlideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default ToastNotification;
