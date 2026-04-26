type PlaceholderModulePageProps = {
  title: string;
  description?: string;
};

export default function PlaceholderModulePage({
  title,
  description = "This module is on the roadmap but is not wired up yet. You can keep using Dashboard and the panels that are already live.",
}: PlaceholderModulePageProps) {
  return (
    <section className="flex min-h-[40vh] flex-col justify-center rounded-xl border border-dashed border-slate-600 bg-slate-900/60 p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-100">{title}</h1>
      <p className="mt-2 max-w-prose text-sm text-slate-400">{description}</p>
      <p className="mt-6 inline-flex rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
        Coming soon
      </p>
    </section>
  );
}
