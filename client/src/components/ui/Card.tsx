import { ReactNode } from "react";
import { motion } from "framer-motion";

interface CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
  className?: string;
  headerAction?: ReactNode;
  noPadding?: boolean;
}

export const Card = ({
  children,
  title,
  subtitle,
  icon,
  onClick,
  hoverable = false,
  className = "",
  headerAction,
  noPadding = false,
}: CardProps) => {
  return (
    <motion.div
      className={`bg-white rounded-xl shadow-sm border border-surface-200 ${hoverable ? "hover:shadow-md hover:border-surface-300 transition-shadow" : ""} ${onClick ? "cursor-pointer" : ""} ${className}`}
      whileHover={hoverable ? { y: -2 } : {}}
      onClick={onClick}
    >
      {(title || subtitle || headerAction) && (
        <div className={`flex items-center justify-between p-6 pb-4 ${noPadding ? "p-0 pb-0" : ""}`}>
          <div className="flex items-center gap-3">
            {icon && <div className="text-primary-600">{icon}</div>}
            <div>
              {title && <h3 className="text-lg font-semibold text-surface-900">{title}</h3>}
              {subtitle && <p className="text-sm text-surface-500">{subtitle}</p>}
            </div>
          </div>
          {headerAction}
        </div>
      )}
      <div className={noPadding ? "" : "p-6 pt-0"}>
        {children}
      </div>
    </motion.div>
  );
};