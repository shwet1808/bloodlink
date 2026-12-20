import { createContext, useContext, useState, useCallback } from 'react';
import { ToastContainer as BToastContainer, Toast as BToast } from 'react-bootstrap';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const hideToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      <BToastContainer position="top-end" containerPosition="fixed" className="p-3">
        {toasts.map(toast => (
          <BToast
            key={toast.id}
            bg={variantMap[toast.type]}
            className="border-0 shadow-lg text-white"
            onClose={() => hideToast(toast.id)}
            delay={4000}
            autohide
          >
            <BToast.Header closeButton>
              <strong className="me-auto">{typeLabel(toast.type)}</strong>
            </BToast.Header>
            <BToast.Body>{toast.message}</BToast.Body>
          </BToast>
        ))}
      </BToastContainer>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

export function ToastContainer() {
  return null;
}

const variantMap = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'info'
};

const typeLabel = (type) => ({
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Info'
}[type]);