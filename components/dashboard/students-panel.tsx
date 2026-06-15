import StudentsTable from "@/components/dashboard/students-table";

type StudentsPanelProps = {
  title: string;
  description: string;
  basePath: string;
};

export default function StudentsPanel({
  title,
  description,
  basePath,
}: StudentsPanelProps) {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
      </div>
      <StudentsTable editBasePath={basePath} addHref={`${basePath}/add`} />
    </section>
  );
}
