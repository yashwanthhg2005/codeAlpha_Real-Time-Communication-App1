import React from 'react';
import { X, CheckCircle, Info, AlertTriangle, AlertCircle } from 'lucide-react';
import { useMeeting } from '../context/MeetingContext';

const ToastIcon = ({ type, size = 18 }) => {
  switch (type) {
    case 'success':
      return <CheckCircle size={size} style={{ color: 'var(--success)' }} />;
    case 'warning':
      return <AlertTriangle size={size} style={{ color: 'var(--warning)' }} />;
    case 'danger':
      return <AlertCircle size={size} style={{ color: 'var(--danger)' }} />;
    case 'info':
    default:
      return <Info size={size} style={{ color: 'var(--accent-primary)' }} />;
  }
};

export const Toast = ({ id, title, message, type, onClose }) => {
  return (
    <div className={`toast toast-${type}`}>
      <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
        <div style={{ marginTop: '2px', display: 'flex', flexShrink: 0 }}>
          <ToastIcon type={type} />
        </div>
        <div className="toast-content" style={{ minWidth: 0 }}>
          <div className="toast-title" style={{ color: 'var(--text-primary)' }}>{title}</div>
          <div className="toast-message" style={{ color: 'var(--text-secondary)' }}>{message}</div>
        </div>
        <button onClick={() => onClose(id)} className="toast-close" style={{ display: 'flex', flexShrink: 0 }}>
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useMeeting();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          title={toast.title}
          message={toast.message}
          type={toast.type}
          onClose={removeToast}
        />
      ))}
    </div>
  );
};

export default ToastContainer;
