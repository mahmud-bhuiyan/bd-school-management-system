"use client";

import { RotateCcw } from "lucide-react";

type StudentFilterResetButtonProps = {
  onReset: () => void;
  disabled?: boolean;
  title?: string;
};

export default function StudentFilterResetButton({
  onReset,
  disabled = false,
  title = "Reset filters",
}: StudentFilterResetButtonProps) {
  return (
    <button
      type="button"
      onClick={onReset}
      disabled={disabled}
      title={title}
      aria-label={title}
      className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center self-end rounded-lg border border-slate-300 text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-auto"
    >
      <RotateCcw className="h-4 w-4" aria-hidden />
    </button>
  );
}
