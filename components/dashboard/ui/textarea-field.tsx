import type { ChangeEvent } from "react";

type TextareaFieldProps = {
  name: string;
  label: string;
  placeholder?: string;
  rows?: number;
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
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
}: TextareaFieldProps) {
  return (
    <label className={className ?? "space-y-2"}>
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <textarea
        name={name}
        placeholder={placeholder}
        rows={rows}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange}
        className="min-h-[120px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 sm:min-h-[140px]"
      />
    </label>
  );
}
