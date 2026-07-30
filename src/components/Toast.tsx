import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { BellRing, X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Toast: React.FC = () => {
  const { toastMessage, clearToast } = useAuth();

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        clearToast();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage, clearToast]);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          id="realtime-toast-alert"
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-16 right-4 z-50 max-w-sm w-full bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 p-4 flex items-start gap-3"
        >
          <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 shrink-0">
            {toastMessage.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            ) : toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <BellRing className="w-5 h-5 text-indigo-400 animate-bounce" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-slate-100 flex items-center justify-between">
              {toastMessage.title}
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{toastMessage.message}</p>
          </div>
          <button
            id="toast-close-btn"
            onClick={clearToast}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
