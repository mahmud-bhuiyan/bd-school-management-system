"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/dashboard/ui/confirm-dialog";
import DataTable from "@/components/dashboard/ui/data-table";
import { CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE } from "@/lib/class-messages";
import type { ClassSummary } from "@/lib/class-query";

type ClassesTableProps = {
  editBasePath: string;
  addHref: string;
};

type ConfirmState = {
  classId: string;
  className: string;
};

export default function ClassesTable({ editBasePath, addHref }: ClassesTableProps) {
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/classes");
      if (!response.ok) {
        toast.error("Could not load classes");
        return;
      }
      const json = (await response.json()) as { classes: ClassSummary[] };
      setClasses(json.classes);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchClasses();
  }, [fetchClasses]);

  function requestDeactivate(schoolClass: ClassSummary) {
    if ((schoolClass.studentCount ?? 0) > 0) {
      toast.error(CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE);
      return;
    }

    setConfirmState({ classId: schoolClass.id, className: schoolClass.name });
  }

  async function deactivateClass(classId: string) {
    setPendingId(classId);
    try {
      const response = await fetch(`/api/classes/${classId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: false }),
      });
      const body = (await response.json()) as { message?: string };
      if (!response.ok) {
        toast.error(body.message ?? "Could not deactivate class");
        return;
      }
      toast.success("Class deactivated");
      await fetchClasses();
    } finally {
      setPendingId(null);
      setConfirmState(null);
    }
  }

  async function activateClass(classId: string) {
    setPendingId(classId);
    try {
      const response = await fetch(`/api/classes/${classId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      });
      const body = (await response.json()) as { message?: string };
      if (!response.ok) {
        toast.error(body.message ?? "Could not activate class");
        return;
      }
      toast.success("Class activated");
      await fetchClasses();
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {loading ? "Loading…" : `${classes.length} class${classes.length === 1 ? "" : "es"}`}
        </p>
        <Link
          href={addHref}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
        >
          Add class
        </Link>
      </div>

      <DataTable
        headers={["Name", "Class code", "Max per section", "Status", "Action"]}
        emptyText={loading ? "Loading classes…" : "No classes yet."}
        hasRows={!loading && classes.length > 0}
      >
        {classes.map((schoolClass) => (
          <tr key={schoolClass.id} className="border-t border-slate-100 dark:border-slate-800">
            <td className="px-3 py-3 text-center text-sm font-medium text-slate-900 dark:text-slate-100">
              {schoolClass.name}
            </td>
            <td className="px-3 py-3 text-center text-sm text-slate-700 dark:text-slate-300">
              {String(schoolClass.classCode).padStart(2, "0")}
            </td>
            <td className="px-3 py-3 text-center text-sm text-slate-700 dark:text-slate-300">
              {schoolClass.sectionCapacity}
            </td>
            <td className="px-3 py-3 text-center text-sm">
              <span
                className={
                  schoolClass.isActive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-500 dark:text-slate-400"
                }
              >
                {schoolClass.isActive ? "Active" : "Inactive"}
              </span>
            </td>
            <td className="px-3 py-3 text-center text-sm">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link
                  href={`${editBasePath}/${schoolClass.id}/edit`}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit
                </Link>
                {schoolClass.isActive ? (
                  <button
                    type="button"
                    disabled={pendingId === schoolClass.id}
                    onClick={() => requestDeactivate(schoolClass)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pendingId === schoolClass.id}
                    onClick={() => void activateClass(schoolClass.id)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Activate
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      {confirmState ? (
        <ConfirmDialog
          open={true}
          title="Deactivate class"
          message={`Deactivate ${confirmState.className}? It will be hidden from student registration.`}
          confirmLabel="Deactivate"
          onConfirm={() => void deactivateClass(confirmState.classId)}
          onCancel={() => setConfirmState(null)}
        />
      ) : null}
    </section>
  );
}
