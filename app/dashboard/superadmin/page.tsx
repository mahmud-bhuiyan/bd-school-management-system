import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SchoolSettings } from "@/models/SchoolSettings";
import { User } from "@/models/User";

export default function SuperAdminDashboardPage() {
  return <SuperAdminDashboardContent />;
}

async function SuperAdminDashboardContent() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") return null;

  await connectDB();
  const [totalAdmins, totalTeachers, activeUsers, settings] = await Promise.all([
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ role: "teacher" }),
    User.countDocuments({ isActive: true }),
    SchoolSettings.findOne().select("schoolName"),
  ]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          SuperAdmin Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Control center for users and configuration.
          {settings?.schoolName ? ` Current school: ${settings.schoolName}.` : ""}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Admins", value: String(totalAdmins) },
          { label: "Total Teachers", value: String(totalTeachers) },
          { label: "Open Tickets", value: "0" },
          { label: "Active Users", value: String(activeUsers) },
        ].map((card) => (
          <article
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{card.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
