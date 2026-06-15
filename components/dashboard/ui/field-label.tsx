type FieldLabelProps = {
  label: string;
  required?: boolean;
};

export default function FieldLabel({ label, required = false }: FieldLabelProps) {
  return (
    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
      {label}
      {required ? <span className="text-red-600 dark:text-red-400"> *</span> : null}
    </span>
  );
}
