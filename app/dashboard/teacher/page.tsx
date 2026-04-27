import { auth } from "@/lib/auth";

export default async function TeacherDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== "teacher") return null;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Teacher dashboard</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Welcome back, {session.user.name}. Overview placeholders until academic modules are connected.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Assigned classes", value: "—", hint: "Tied to class data later" },
          { label: "Today’s attendance", value: "—", hint: "Attendance module" },
          { label: "Open tickets", value: "—", hint: "Tickets module" },
          { label: "Notices", value: "—", hint: "School notices module" },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{card.value}</p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{card.hint}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
