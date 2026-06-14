"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import DataTable from "@/components/dashboard/ui/data-table";
import {
  AUDIT_LOG_ACTIONS,
  AUDIT_LOG_ACTION_LABELS,
  type AuditLogAction,
} from "@/lib/audit-log-actions";
import { DASHBOARD_ACTIVITY_LOGS_HREF, ROLE_LABELS, type UserRole } from "@/lib/constants";
import type { AuditLogListItem } from "@/lib/audit-log-read";

type ActivityLogsPanelProps = {
  role: UserRole;
  logs: AuditLogListItem[];
  page: number;
  totalPages: number;
  actionFilter: string;
  visibilityFilter: string;
};

const SUBTITLES: Record<UserRole, string> = {
  superadmin:
    "All activity for every user (SuperAdmin, Admin, and Teacher). Logs cannot be deleted.",
  admin: "All Admin and Teacher activity at your school. SuperAdmin-only actions are not shown.",
  teacher: "Your activity only. Logs cannot be deleted.",
};

function buildHref(page: number, actionFilter: string, visibilityFilter: string): string {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (actionFilter) params.set("action", actionFilter);
  if (visibilityFilter) params.set("visibility", visibilityFilter);
  const qs = params.toString();
  return qs ? `${DASHBOARD_ACTIVITY_LOGS_HREF}?${qs}` : DASHBOARD_ACTIVITY_LOGS_HREF;
}

export default function ActivityLogsPanel({
  role,
  logs,
  page,
  totalPages,
  actionFilter,
  visibilityFilter,
}: ActivityLogsPanelProps) {
  const router = useRouter();

  function navigate(nextPage: number, nextAction: string, nextVisibility: string) {
    router.push(buildHref(nextPage, nextAction, nextVisibility));
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-400">{SUBTITLES[role]}</p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <span className="font-medium">Action</span>
          <select
            value={actionFilter}
            onChange={(e) => navigate(1, e.target.value, visibilityFilter)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
          >
            <option value="">All actions</option>
            {AUDIT_LOG_ACTIONS.map((action) => (
              <option key={action} value={action}>
                {AUDIT_LOG_ACTION_LABELS[action]}
              </option>
            ))}
          </select>
        </label>

        {role === "superadmin" ? (
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-medium">Visibility</span>
            <select
              value={visibilityFilter}
              onChange={(e) => navigate(1, actionFilter, e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            >
              <option value="">All</option>
              <option value="school">School</option>
              <option value="system">System</option>
            </select>
          </label>
        ) : null}
      </div>

      <DataTable
        headers={["Time", "Actor", "Role", "Action", "Summary", "Target"]}
        emptyText="No activity logs yet."
        hasRows={logs.length > 0}
      >
        {logs.map((log) => (
          <tr key={log.id} className="border-b border-slate-200 dark:border-slate-800">
            <td className="whitespace-nowrap px-3 py-3 text-slate-700 dark:text-slate-300 sm:px-4">
              {format(new Date(log.createdAt), "MMM d, yyyy HH:mm")}
            </td>
            <td className="px-3 py-3 sm:px-4">
              <div className="font-medium text-slate-900 dark:text-slate-100">
                {log.actorName ?? "—"}
              </div>
              {log.actorEmail ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">{log.actorEmail}</div>
              ) : null}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-slate-700 dark:text-slate-300 sm:px-4">
              {log.actorRole ? ROLE_LABELS[log.actorRole] : "—"}
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-slate-700 dark:text-slate-300 sm:px-4">
              {AUDIT_LOG_ACTION_LABELS[log.action as AuditLogAction] ?? log.action}
            </td>
            <td className="px-3 py-3 text-slate-700 dark:text-slate-300 sm:px-4">{log.summary}</td>
            <td className="px-3 py-3 text-slate-700 dark:text-slate-300 sm:px-4">
              {log.targetLabel ?? "—"}
            </td>
          </tr>
        ))}
      </DataTable>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3">
          {page > 1 ? (
            <Link
              href={buildHref(page - 1, actionFilter, visibilityFilter)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 dark:border-slate-600 dark:text-slate-200"
            >
              Previous
            </Link>
          ) : (
            <span className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 opacity-50 dark:border-slate-600 dark:text-slate-200">
              Previous
            </span>
          )}
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Page {page} of {totalPages}
          </p>
          {page < totalPages ? (
            <Link
              href={buildHref(page + 1, actionFilter, visibilityFilter)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 dark:border-slate-600 dark:text-slate-200"
            >
              Next
            </Link>
          ) : (
            <span className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 opacity-50 dark:border-slate-600 dark:text-slate-200">
              Next
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
}
