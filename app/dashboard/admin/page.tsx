import Link from "next/link";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  await connectDB();
  const teacherCount = await User.countDocuments({ role: "teacher" });

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Admin dashboard</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Manage teachers and school website information. Use the sidebar for full screens.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            label: "Teachers",
            value: String(teacherCount),
            href: "/dashboard/admin/teachers",
          },
          { label: "Messages", value: "0", href: null },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{card.value}</p>
            {card.href ? (
              <Link
                href={card.href}
                className="mt-3 inline-block text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-sky-400 dark:hover:text-sky-300"
              >
                Open →
              </Link>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Coming in a later phase</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
