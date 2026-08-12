import { ReactNode, forwardRef } from "react";

interface InputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  type?: "text" | "email" | "tel" | "number" | "password" | "url";
  disabled?: boolean;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  rows?: number;
  as?: "input" | "textarea";
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, placeholder, value, onChange, onBlur, type = "text", disabled, error, hint, required, className, as = "input", icon, rows = 3 }, ref) => {
    const handleChange = (e: any) => {
      onChange?.(e.target.value);
    };

    return (
      <div className={`space-y-1 ${className}`}>
        {label && (
          <label className="flex items-center gap-2 text-sm font-medium text-surface-700">
            {required && <span className="text-danger-500">*</span>}
            {label}
          </label>
        )}
        <div className="relative">
          {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">{icon}</div>}
          {as === "textarea" ? (
            <textarea
              ref={ref as any}
              value={value}
              onChange={handleChange}
              onBlur={onBlur}
              placeholder={placeholder}
              disabled={disabled}
              rows={rows}
              className={`w-full px-4 py-2.5 rounded-lg border border-surface-300 bg-white text-surface-900 placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-colors resize-y min-h-[80px] ${icon ? "pl-10" : ""} ${error ? "border-danger-500 focus:border-danger-500 focus:ring-danger-500/20" : ""}`}
            />
          ) : (
            <input
              ref={ref}
              type={type}
              value={value}
              onChange={handleChange}
              onBlur={onBlur}
              placeholder={placeholder}
              disabled={disabled}
              required={required}
              className={`w-full px-4 py-2.5 rounded-lg border border-surface-300 bg-white text-surface-900 placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-colors ${icon ? "pl-10" : ""} ${error ? "border-danger-500 focus:border-danger-500 focus:ring-danger-500/20" : ""}`}
            />
          )}
        </div>
        {error && <p className="text-sm text-danger-600">{error}</p>}
        {hint && !error && <p className="text-sm text-surface-500">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";