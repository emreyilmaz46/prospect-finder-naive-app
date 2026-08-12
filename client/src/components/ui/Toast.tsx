import { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { XMarkIcon } from "@heroicons/react/24/outline";

interface ToastProps {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message: string;
  onClose: (id: string) => void;
}

const toastConfig = {
  success: {
    bg: "bg-success-500",
    icon: "✓",
  },
  error: {
    bg: "bg-danger-500",
    icon: "!",
  },
  warning: {
    bg: "bg-warning-500",
    icon: "!",
  },
  info: {
    bg: "bg-primary-500",
    icon: "i",
  },
};

export const Toast = ({ id, type, title, message, onClose }: ToastProps) => {
  const config = toastConfig[type];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.9 }}
        className={`${config.bg} text-white px-4 py-3 rounded-lg shadow-lg max-w-sm w-full`}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
            {config.icon}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{title}</p>
            <p className="text-sm opacity-90">{message}</p>
          </div>
          <motion.button
            onClick={() => onClose(id)}
            className="flex-shrink-0 p-1 rounded hover:bg-white/10 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <XMarkIcon className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export const ToastContainer = ({ toasts, onClose }: { toasts: any[]; onClose: (id: string) => void }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            {...toast}
            onClose={onClose}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};