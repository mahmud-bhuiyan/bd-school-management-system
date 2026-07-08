"use client";

import type { ChangeEvent } from "react";
import { STUDENT_SEARCH_PLACEHOLDER } from "@/lib/student-search";

type StudentSearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
};

const inputClassName =
  "min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-400/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus-visible:ring-slate-500/40 dark:focus-visible:ring-offset-slate-900";

export default function StudentSearchInput({
  value,
  onChange,
  disabled = false,
  placeholder = STUDENT_SEARCH_PLACEHOLDER,
  className,
}: StudentSearchInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <input
      type="search"
      value={value}
      onChange={handleChange}
      disabled={disabled}
      placeholder={placeholder}
      aria-label={placeholder}
      className={className ? `${inputClassName} ${className}` : inputClassName}
    />
  );
}
