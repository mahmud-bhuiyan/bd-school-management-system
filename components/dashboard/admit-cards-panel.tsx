"use client";

import AdmitCardsTable from "@/components/dashboard/admit-cards-table";
import { ADMIT_CARD_TERMS, type AdmitCardTermValue } from "@/lib/admit-card-terms";

type AdmitCardsPanelProps = {
  basePath: string;
  title: string;
  description: string;
  selectedTerm: AdmitCardTermValue | "";
  onTermChange: (term: AdmitCardTermValue | "") => void;
};

export default function AdmitCardsPanel({
  basePath,
  title,
  description,
  selectedTerm,
  onTermChange,
}: AdmitCardsPanelProps) {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        <label htmlFor="admit-card-term" className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
          Exam term
        </label>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Select the examination term before previewing admit cards. To download all for a class, pick a term and class (section optional), then use Download all.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            id="admit-card-term"
            value={selectedTerm}
            onChange={(event) => onTermChange(event.target.value as AdmitCardTermValue | "")}
            className="min-h-10 w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Select term</option>
            {ADMIT_CARD_TERMS.map((term) => (
              <option key={term.value} value={term.value}>
                {term.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onTermChange("")}
            disabled={!selectedTerm}
            className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Clear
          </button>
        </div>
      </div>

      <AdmitCardsTable basePath={basePath} selectedTerm={selectedTerm} />
    </section>
  );
}
