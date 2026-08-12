import { ReactNode } from "react";
import { motion } from "framer-motion";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "default";
  className?: string;
  text?: string;
}

export const Spinner = ({ size = "md", variant = "primary", className = "", text }: SpinnerProps) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const variantClasses = {
    primary: "border-primary-600",
    secondary: "border-secondary-600",
    default: "border-surface-600",
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <motion.div
        className={`border-2 border-t-transparent rounded-full ${sizeClasses[size]} ${variantClasses[variant]}`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      {text && <p className="text-sm text-surface-600">{text}</p>}
    </div>
  );
};