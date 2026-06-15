import type { ChangeEvent } from "react";
import FieldLabel from "@/components/dashboard/ui/field-label";

type SelectOption = {
  label: string;
  value: string;
};

type SelectFieldProps = {
  name: string;
  label: string;
  options: SelectOption[];
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  required?: boolean;
};

export default function SelectField({
  name,
  label,
  options,
  defaultValue,
  value,
  onChange,
  required = false,
}: SelectFieldProps) {
  return (
    <label className="space-y-2">
      <FieldLabel label={label} required={required} />
      <select
        name={name}
        required={required}
        {...(value !== undefined ? { value, onChange } : { defaultValue, onChange })}
        className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
