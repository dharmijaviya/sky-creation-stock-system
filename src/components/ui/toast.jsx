import { createContext, useContext, useMemo, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [message, setMessage] = useState(null);

  const value = useMemo(() => ({
    toast: (text, type = 'success') => {
      setMessage({ text, type, id: Date.now() });
      window.clearTimeout(window.__skyToastTimer);
      window.__skyToastTimer = window.setTimeout(() => setMessage(null), 2800);
    },
  }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <div className={`fixed bottom-5 right-5 z-50 rounded-2xl px-4 py-3 text-sm shadow-glow ${message.type === 'error' ? 'bg-rose-600 text-white' : 'bg-navy-600 text-white'}`}>
          {message.text}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
