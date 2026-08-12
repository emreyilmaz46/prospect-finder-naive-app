import { useState, useEffect, useCallback } from "react";

interface UseDropdownProps {
  initialValue?: string;
  options: { value: string; label: string; icon?: React.ReactNode }[];
  onChange?: (value: string) => void;
}

export const useDropdown = ({ initialValue, options, onChange }: UseDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(initialValue || "");

  const selected = options.find((o) => o.value === value);

  const select = useCallback(
    (v: string) => {
      setValue(v);
      setOpen(false);
      onChange?.(v);
    },
    [onChange]
  );

  const toggle = useCallback(() => setOpen((o) => !o), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const handleOutsideClick = () => close();
    if (open) {
      document.addEventListener("click", handleOutsideClick);
      return () => document.removeEventListener("click", handleOutsideClick);
    }
  }, [open, close]);

  return {
    open,
    value,
    selected,
    options,
    select,
    toggle,
    close,
    setValue,
  };
};