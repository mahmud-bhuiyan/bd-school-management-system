"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { format } from "date-fns";
import { X } from "lucide-react";
import {
  AUDIT_LOG_ACTION_LABELS,
  type AuditLogAction,
} from "@/lib/audit-log-actions";
import { ROLE_LABELS, type UserRole } from "@/lib/constants";
import { labelForStudentField } from "@/lib/student-field-labels";
import type { AuditLogListItem } from "@/lib/audit-log-read";

type StudentUpdateHistoryModalProps = {
  open: boolean;
  studentId: string;
  studentName: string;
  onClose: () => void;
};

type HistoryResponse = {
  logs: AuditLogListItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

function formatChangedFields(metadata: Record<string, unknown> | null): string | null {
  const fields = metadata?.changedFields;
  if (!Array.isArray(fields) || fields.length === 0) return null;
  return fields.map((field) => labelForStudentField(String(field))).join(", ");
}

export default function StudentUpdateHistoryModal({
  open,
  studentId,
  studentName,
  onClose,
}: StudentUpdateHistoryModalProps) {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<AuditLogListItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const response = await fetch(`/api/students/${studentId}/history?limit=50`);
        const body = (await response.json()) as HistoryResponse & { message?: string };
        if (!response.ok) {
          if (!cancelled) setError(body.message ?? "Could not load update history");
          return;
        }
        if (!cancelled) setLogs(body.logs);
      } catch {
        if (!cancelled) setError("Could not load update history");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, studentId]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/70"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-history-title"
        className="relative z-10 flex max-h-[min(85vh,640px)] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div>
            <h2
              id="student-history-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Update history
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{studentName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          {loading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading history…</p>
          ) : error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No update history yet.</p>
          ) : (
            <ul className="space-y-4">
              {logs.map((log) => {
                const changed = formatChangedFields(log.metadata);
                const actorRole = log.actorRole as UserRole | null;

                return (
                  <li
                    key={log.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {AUDIT_LOG_ACTION_LABELS[log.action as AuditLogAction] ?? log.action}
                      </p>
                      <time className="text-xs text-slate-500 dark:text-slate-400">
                        {format(new Date(log.createdAt), "dd MMM yyyy, HH:mm")}
                      </time>
                    </div>
                    <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{log.summary}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      By{" "}
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {log.actorName ?? "Unknown"}
                      </span>
                      {log.actorEmail ? ` (${log.actorEmail})` : ""}
                      {actorRole ? ` · ${ROLE_LABELS[actorRole]}` : ""}
                    </p>
                    {changed ? (
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                        Updated fields: {changed}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
