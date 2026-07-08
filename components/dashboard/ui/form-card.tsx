import type { ReactNode } from "react";

type FormCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export default function FormCard({ title, description, children }: FormCardProps) {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
        {description ? (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
        ) : null}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        {children}
      </div>
    </section>
  );
}
