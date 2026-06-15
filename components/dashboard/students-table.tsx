"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/dashboard/ui/confirm-dialog";
import DataTable from "@/components/dashboard/ui/data-table";
import { SECTION_OPTIONS, classLabelFromMap } from "@/lib/student-class-levels";
import type { ClassSummary } from "@/lib/class-query";
import { formatAdmissionDate } from "@/lib/student-display";
import type { StudentSummary } from "@/lib/student-mutations";

type StudentsTableProps = {
  editBasePath: string;
  addHref: string;
};

type ListResponse = {
  students: StudentSummary[];
  total: number;
  page: number;
  limit: number;
};

type StudentTab = "active" | "inactive";

type ConfirmAction = "activate" | "deactivate";

type ConfirmState = {
  action: ConfirmAction;
  studentId: string;
  studentName: string;
};

function confirmCopy(action: ConfirmAction, studentName: string) {
  switch (action) {
    case "activate":
      return {
        title: "Activate student",
        message: `Activate ${studentName}? This student will appear as active again.`,
        confirmLabel: "Activate",
        confirmVariant: "default" as const,
      };
    case "deactivate":
      return {
        title: "Deactivate student",
        message: `Deactivate ${studentName}? The record will stay in the system but show as inactive.`,
        confirmLabel: "Deactivate",
        confirmVariant: "default" as const,
      };
  }
}

export default function StudentsTable({ editBasePath, addHref }: StudentsTableProps) {
  const [search, setSearch] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [section, setSection] = useState("");
  const [academicSession, setAcademicSession] = useState("");
  const [tab, setTab] = useState<StudentTab>("active");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse>({
    students: [],
    total: 0,
    page: 1,
    limit: 8,
  });
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [classes, setClasses] = useState<ClassSummary[]>([]);

  const fetchClasses = useCallback(async () => {
    try {
      const response = await fetch("/api/classes");
      if (!response.ok) return;
      const json = (await response.json()) as { classes: ClassSummary[] };
      setClasses(json.classes);
    } catch {
      // filter falls back to empty list
    }
  }, []);

  useEffect(() => {
    void fetchClasses();
  }, [fetchClasses]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "8",
        isActive: tab === "active" ? "true" : "false",
      });
      if (search.trim()) params.set("search", search.trim());
      if (classLevel) params.set("classLevel", classLevel);
      if (section) params.set("section", section);
      if (academicSession.trim()) params.set("academicSession", academicSession.trim());

      const response = await fetch(`/api/students?${params.toString()}`);
      if (!response.ok) {
        toast.error("Could not load students");
        return;
      }
      const json = (await response.json()) as ListResponse;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, [page, search, classLevel, section, academicSession, tab]);

  useEffect(() => {
    void fetchStudents();
  }, [fetchStudents]);

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
  const currentPage = Math.min(page, totalPages);

  function openConfirm(action: ConfirmAction, student: StudentSummary) {
    setConfirmState({
      action,
      studentId: student.id,
      studentName: student.name,
    });
  }

  async function toggleStatus(studentId: string, nextState: boolean) {
    setPendingId(studentId);
    try {
      const response = await fetch(`/api/students/${studentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });
      if (!response.ok) {
        const body = (await response.json()) as { message?: string };
        toast.error(body.message ?? "Could not update status");
        return;
      }
      toast.success(nextState ? "Student activated" : "Student deactivated");
      setConfirmState(null);
      await fetchStudents();
    } finally {
      setPendingId(null);
    }
  }

  async function handleConfirm() {
    if (!confirmState) return;

    const { action, studentId } = confirmState;
    if (action === "activate") {
      await toggleStatus(studentId, true);
      return;
    }
    await toggleStatus(studentId, false);
  }

  const dialog = confirmState ? confirmCopy(confirmState.action, confirmState.studentName) : null;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
      <ConfirmDialog
        open={confirmState !== null}
        title={dialog?.title ?? "Confirm action"}
        message={dialog?.message ?? ""}
        confirmLabel={dialog?.confirmLabel}
        confirmVariant={dialog?.confirmVariant}
        loading={pendingId === confirmState?.studentId}
        onCancel={() => {
          if (pendingId) return;
          setConfirmState(null);
        }}
        onConfirm={() => void handleConfirm()}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={() => {
              setTab("active");
              setPage(1);
            }}
            className={`min-h-9 rounded-md px-4 py-2 text-sm font-semibold transition ${
              tab === "active"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Active students
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("inactive");
              setPage(1);
            }}
            className={`min-h-9 rounded-md px-4 py-2 text-sm font-semibold transition ${
              tab === "inactive"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Inactive students
          </button>
        </div>
        {tab === "active" ? (
          <Link
            href={addHref}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          >
            Add student
          </Link>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search name, ID, parent"
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <select
          value={classLevel}
          onChange={(event) => {
            setClassLevel(event.target.value);
            setPage(1);
          }}
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="">All classes</option>
          {classes.map((item) => (
            <option key={item.id} value={String(item.classCode)}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={section}
          onChange={(event) => {
            setSection(event.target.value);
            setPage(1);
          }}
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="">All sections</option>
          {SECTION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <input
          value={academicSession}
          onChange={(event) => {
            setAcademicSession(event.target.value.replace(/\D/g, "").slice(0, 4));
            setPage(1);
          }}
          placeholder="Session year (e.g. 2026)"
          inputMode="numeric"
          className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {loading ? "Loading…" : `${data.total} result${data.total === 1 ? "" : "s"}`}
      </p>

      <DataTable
        headers={["Student ID", "Name", "Class", "Section", "Roll", "Status", "Action"]}
        emptyText={
          loading
            ? "Loading students…"
            : tab === "active"
              ? "No active students found for this search."
              : "No inactive students found for this search."
        }
        hasRows={!loading && data.students.length > 0}
      >
        {data.students.map((student) => (
          <tr key={student.id} className="border-b border-slate-200 dark:border-slate-800">
            <td className="px-3 py-3 font-mono text-sm text-slate-900 dark:text-slate-200 sm:px-4">
              {student.studentId}
            </td>
            <td className="px-3 py-3 text-slate-900 dark:text-slate-200 sm:px-4">
              <div>{student.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Admitted: {formatAdmissionDate(student.admissionDate)}
              </div>
            </td>
            <td className="px-3 py-3 text-slate-600 dark:text-slate-400 sm:px-4">
              {classLabelFromMap(student.classLevel, classes)}
            </td>
            <td className="px-3 py-3 text-slate-600 dark:text-slate-400 sm:px-4">
              {student.section}
            </td>
            <td className="px-3 py-3 text-slate-600 dark:text-slate-400 sm:px-4">
              {student.roll}
            </td>
            <td className="px-3 py-3 sm:px-4">
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                  student.isActive
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                    : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                }`}
              >
                {student.isActive ? "Active" : "Inactive"}
              </span>
            </td>
            <td className="px-3 py-3 sm:px-4">
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`${editBasePath}/${student.id}/edit`}
                  className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit
                </Link>
                {tab === "active" ? (
                  <button
                    type="button"
                    disabled={pendingId === student.id}
                    onClick={() => openConfirm("deactivate", student)}
                    className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {pendingId === student.id ? "Saving..." : "Deactivate"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pendingId === student.id}
                    onClick={() => openConfirm("activate", student)}
                    className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {pendingId === student.id ? "Saving..." : "Activate"}
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      <div className="flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-center sm:text-left">
          Page {currentPage} of {totalPages}
        </p>
        <div className="flex justify-center gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1 || loading}
            className="min-h-10 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages || loading}
            className="min-h-10 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
