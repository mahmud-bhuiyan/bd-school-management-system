import type { ChangeEvent, HTMLAttributes } from "react";
import FieldLabel from "@/components/dashboard/ui/field-label";

type InputFieldProps = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "date";
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
};

export default function InputField({
  name,
  label,
  type = "text",
  placeholder,
  required = false,
  minLength,
  maxLength,
  inputMode,
  autoComplete,
  defaultValue,
  value,
  onChange,
  disabled = false,
}: InputFieldProps) {
  return (
    <label className="space-y-2">
      <FieldLabel label={label} required={required} />
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
        {...(value !== undefined ? { value, onChange } : { defaultValue, onChange })}
        disabled={disabled}
        className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-400/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus-visible:ring-slate-500/40 dark:focus-visible:ring-offset-slate-900"
      />
    </label>
  );
}
