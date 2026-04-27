import type { ChangeEvent } from "react";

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
};

export default function SelectField({
  name,
  label,
  options,
  defaultValue,
  value,
  onChange,
}: SelectFieldProps) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <select
        name={name}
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
