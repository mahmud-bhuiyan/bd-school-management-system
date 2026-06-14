import { redirect } from "next/navigation";
import ActivityLogsPanel from "@/components/dashboard/activity-logs-panel";
import { queryAuditLogs } from "@/lib/audit-log-read";
import { auth } from "@/lib/auth";

type PageProps = {
  searchParams: Promise<{
    page?: string;
    action?: string;
    visibility?: string;
  }>;
};

export default async function ActivityLogsPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const params = await searchParams;
  const page = Number(params.page);
  const actionFilter = params.action?.trim() ?? "";
  const visibilityFilter = params.visibility?.trim() ?? "";

  const result = await queryAuditLogs({
    role: session.user.role,
    userId: session.user.id,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: 25,
    action: actionFilter || undefined,
    visibility: visibilityFilter || undefined,
  });

  if (!result.ok) {
    redirect("/dashboard/activity-logs");
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Activity logs</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Immutable audit trail of sign-ins, account changes, and school settings updates.
        </p>
      </div>
      <ActivityLogsPanel
        role={session.user.role}
        logs={result.logs}
        page={result.pagination.page}
        totalPages={result.pagination.totalPages}
        actionFilter={actionFilter}
        visibilityFilter={visibilityFilter}
      />
    </section>
  );
}
