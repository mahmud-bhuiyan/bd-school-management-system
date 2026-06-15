"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
} from "date-fns";
import { Calendar } from "lucide-react";
import FieldLabel from "@/components/dashboard/ui/field-label";
import { formatAgeYearsMonths } from "@/lib/student-display";

type DatePickerFieldProps = {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  maxDate?: Date;
  minDate?: Date;
  required?: boolean;
  showAge?: boolean;
};

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  value: String(index),
  label: format(new Date(2024, index, 1), "MMMM"),
}));

function parseIsoDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function toIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isDisabledDay(date: Date, minDate?: Date, maxDate?: Date): boolean {
  const day = startOfDay(date);
  if (minDate && day < startOfDay(minDate)) return true;
  if (maxDate && day > startOfDay(maxDate)) return true;
  return false;
}

function defaultViewDate(minDate?: Date, maxDate?: Date, selected?: Date): Date {
  if (selected) return startOfMonth(selected);

  const max = maxDate ?? new Date();
  const min = minDate ?? new Date(max.getFullYear() - 25, 0, 1);
  const midpointYear = Math.round((max.getFullYear() + min.getFullYear()) / 2);
  return new Date(midpointYear, 0, 1);
}

function getYearOptions(minDate?: Date, maxDate?: Date): number[] {
  const maxYear = (maxDate ?? new Date()).getFullYear();
  const minYear = (minDate ?? new Date(maxYear - 25, 0, 1)).getFullYear();
  const years: number[] = [];
  for (let year = maxYear; year >= minYear; year -= 1) {
    years.push(year);
  }
  return years;
}

export default function DatePickerField({
  name,
  label,
  defaultValue = "",
  placeholder = "Select date",
  maxDate,
  minDate,
  required = false,
  showAge = false,
}: DatePickerFieldProps) {
  const initial = parseIsoDate(defaultValue);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Date | undefined>(initial);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    defaultViewDate(minDate, maxDate, initial)
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const yearOptions = useMemo(() => getYearOptions(minDate, maxDate), [minDate, maxDate]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingBlanks = monthStart.getDay();

  function selectDay(day: Date) {
    if (isDisabledDay(day, minDate, maxDate)) return;
    setSelected(day);
    setOpen(false);
  }

  function setMonth(monthIndex: number) {
    setViewMonth(new Date(viewMonth.getFullYear(), monthIndex, 1));
  }

  function setYear(year: number) {
    setViewMonth(new Date(year, viewMonth.getMonth(), 1));
  }

  function openPicker() {
    setViewMonth(defaultViewDate(minDate, maxDate, selected));
    setOpen(true);
  }

  const selectClassName =
    "min-h-9 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100";

  return (
    <div ref={containerRef} className="relative space-y-2">
      <div className="flex items-center gap-2">
        <FieldLabel label={label} required={required} />
        {showAge && selected ? (
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {formatAgeYearsMonths(selected)}
          </span>
        ) : null}
      </div>
      <input
        type="hidden"
        name={name}
        value={selected ? toIsoDate(selected) : ""}
        required={required}
      />
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openPicker())}
        className="flex min-h-10 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition hover:border-slate-400 focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-slate-600"
      >
        <span
          className={
            selected ? "text-slate-900 dark:text-slate-100" : "text-slate-400 dark:text-slate-500"
          }
        >
          {selected ? format(selected, "dd MMM yyyy") : placeholder}
        </span>
        <Calendar className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden />
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-20 mt-1 w-[min(100%,18.5rem)] rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-3 grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Month
              </span>
              <select
                value={viewMonth.getMonth()}
                onChange={(event) => setMonth(Number(event.target.value))}
                className={selectClassName}
                aria-label="Select month"
              >
                {MONTH_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Year
              </span>
              <select
                value={viewMonth.getFullYear()}
                onChange={(event) => setYear(Number(event.target.value))}
                className={selectClassName}
                aria-label="Select year"
              >
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: leadingBlanks }).map((_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {days.map((day) => {
              const disabled = isDisabledDay(day, minDate, maxDate);
              const isSelected = selected ? isSameDay(day, selected) : false;
              const inMonth = isSameMonth(day, viewMonth);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => selectDay(day)}
                  className={`h-8 rounded-md text-xs font-medium transition ${
                    isSelected
                      ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                      : disabled
                        ? "cursor-not-allowed text-slate-300 dark:text-slate-600"
                        : inMonth
                          ? "text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
