import { ReactNode } from "react";
import { motion } from "framer-motion";

interface ProgressBarProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "primary" | "success" | "warning" | "danger";
  animated?: boolean;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export const ProgressBar = ({
  value,
  max = 100,
  size = "md",
  variant = "primary",
  animated = true,
  label,
  showValue = false,
  className = "",
}: ProgressBarProps) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const variantClasses = {
    default: "bg-surface-300",
    primary: "bg-primary-600",
    success: "bg-success-600",
    warning: "bg-warning-600",
    danger: "bg-danger-600",
  };

  const sizeClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-sm text-surface-600">{label}</span>}
          {showValue && <span className="text-sm font-medium text-surface-700">{Math.round(percentage)}%</span>}
        </div>
      )}
      <div className={`w-full ${sizeClasses[size]} bg-surface-100 rounded-full overflow-hidden`}>
        <motion.div
          className={`${variantClasses[variant]} h-full rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: animated ? 0.5 : 0, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};