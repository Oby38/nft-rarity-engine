"use client";

import { useCallback, useEffect, useRef } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = "Search by Token ID…" }: SearchBarProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => onChange(e.target.value), 300);
    },
    [onChange]
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <input
      type="search"
      defaultValue={value}
      onChange={handleChange}
      placeholder={placeholder}
      className="w-full max-w-sm bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-white/20"
      aria-label="Search tokens"
    />
  );
}
