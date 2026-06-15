import type { ChangeEvent } from "react";
import FieldLabel from "@/components/dashboard/ui/field-label";

type TextareaFieldProps = {
  name: string;
  label: string;
  placeholder?: string;
  rows?: number;
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
  required?: boolean;
  disabled?: boolean;
};

export default function TextareaField({
  name,
  label,
  placeholder,
  rows = 3,
  defaultValue,
  value,
  onChange,
  className,
  required = false,
  disabled = false,
}: TextareaFieldProps) {
  return (
    <label className={className ?? "space-y-2"}>
      <FieldLabel label={label} required={required || !disabled} />
      <textarea
        name={name}
        placeholder={placeholder}
        rows={rows}
        {...(value !== undefined ? { value, onChange } : { defaultValue, onChange })}
        required={required}
        disabled={disabled}
        className="min-h-[120px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 sm:min-h-[140px]"
      />
    </label>
  );
}
