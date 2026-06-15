import Link from "next/link";

type FormActionsProps = {
  submitLabel: string;
  cancelHref: string;
  disabled?: boolean;
};

export default function FormActions({ submitLabel, cancelHref, disabled = false }: FormActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <button
        type="submit"
        disabled={disabled}
        className="min-h-10 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
      >
        {submitLabel}
      </button>
      <Link
        href={cancelHref}
        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        Cancel
      </Link>
    </div>
  );
}
