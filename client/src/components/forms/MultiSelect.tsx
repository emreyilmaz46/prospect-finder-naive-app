import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDownIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { UNIQUE_REGIONS } from "../../types";
import { Badge, Input } from "../../components/ui";

interface MultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  maxDisplay?: number;
  disabled?: boolean;
  searchable?: boolean;
}

export const MultiSelect = ({
  value = [],
  onChange,
  placeholder = "Seçin...",
  label,
  error,
  maxDisplay = 3,
  disabled = false,
  searchable = true,
}: MultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = searchable
    ? UNIQUE_REGIONS.filter(
        (r) =>
          !value.includes(r) &&
          r.toLowerCase().includes(search.toLowerCase())
      )
    : UNIQUE_REGIONS.filter((r) => !value.includes(r));

  const removeItem = (item: string) => {
    onChange(value.filter((v) => v !== item));
  };

  const addItem = (item: string) => {
    if (!value.includes(item)) {
      onChange([...value, item]);
    }
    setSearch("");
  };

  const displayedValues = value.slice(0, maxDisplay);
  const remainingCount = value.length - maxDisplay;

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label className="block text-sm font-medium text-surface-700 mb-1">
          {label}
        </label>
      )}
      <motion.div
        className={`min-h-[44px] w-full px-3 py-2 rounded-lg border border-surface-300 bg-white focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${error ? "border-danger-500 focus-within:border-danger-500 focus-within:ring-danger-500/20" : ""}`}
        onClick={() => !disabled && setOpen(!open)}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <AnimatePresence>
            {displayedValues.map((v) => (
              <motion.div
                key={v}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <Badge variant="primary" size="sm" removable={!disabled} onRemove={() => !disabled && removeItem(v)}>
                  {v}
                </Badge>
              </motion.div>
            ))}
          </AnimatePresence>
          {remainingCount > 0 && (
            <Badge variant="outline" size="sm">
              +{remainingCount} daha
            </Badge>
          )}
          <input
            type="text"
            readOnly={disabled}
            placeholder={value.length === 0 ? placeholder : ""}
            className="flex-1 outline-none bg-transparent text-surface-900 placeholder-surface-400 min-w-[100px]"
            value={open && searchable ? search : ""}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && search === "" && !disabled) {
                removeItem(value[value.length - 1]);
              }
            }}
          />
          <ChevronDownIcon className={`w-4 h-4 text-surface-400 transition-transform flex-shrink-0 ${open ? "rotate-180" : ""}`} />
        </div>
      </motion.div>

      <AnimatePresence>
        {open && !disabled && (
          <motion.div
            className="absolute z-50 w-full mt-1 bg-white border border-surface-200 rounded-lg shadow-lg max-h-60 overflow-auto"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
          >
            {searchable && (
              <div className="p-2 border-b border-surface-200">
                <Input
                  placeholder="Şehir ara..."
                  value={search}
                  onChange={setSearch}
                  className="!mb-0 !mt-0"
                />
              </div>
            )}
            {filteredOptions.length > 0 ? (
              <div className="py-1">
                {filteredOptions.map((option, idx) => (
                  <motion.div
                    key={`${option}-${idx}`}
                    className="px-3 py-2 hover:bg-surface-50 cursor-pointer flex items-center justify-between"
                    onClick={() => addItem(option)}
                    whileHover={{ backgroundColor: "#F1F5F9" }}
                  >
                    <span className="text-sm text-surface-700">{option}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-surface-500">
                {search ? "Eşleşen şehir bulunamadı" : "Tüm şehirler seçildi"}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="mt-1 text-sm text-danger-600">{error}</p>}
    </div>
  );
};