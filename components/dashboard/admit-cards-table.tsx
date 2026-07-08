"use client";

import Link from "next/link";
import { Download } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DataTable from "@/components/dashboard/ui/data-table";
import Pagination from "@/components/dashboard/ui/pagination";
import StudentFilterResetButton from "@/components/dashboard/student-filter-reset-button";
import StudentSearchInput from "@/components/dashboard/student-search-input";
import { SECTION_OPTIONS, classLabelFromMap } from "@/lib/student-class-levels";
import type { AdmitCardTermValue } from "@/lib/admit-card-terms";
import { buildAdmitCardPreviewHref } from "@/lib/admit-card-url";
import { runAdmitCardBulkDownload } from "@/lib/admit-card-bulk-download";
import type { ClassSummary } from "@/lib/class-query";
import { normalizeStudentSearchInput } from "@/lib/student-search";
import type { StudentSummary } from "@/lib/student-mutations";

type AdmitCardsTableProps = {
  basePath: string;
  selectedTerm: AdmitCardTermValue | "";
};

type ListResponse = {
  students: StudentSummary[];
  total: number;
  page: number;
  limit: number;
};

export default function AdmitCardsTable({ basePath, selectedTerm }: AdmitCardsTableProps) {
  const [search, setSearch] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [section, setSection] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse>({
    students: [],
    total: 0,
    page: 1,
    limit: 8,
  });
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    current: number;
    total: number;
    studentName: string;
  } | null>(null);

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
        isActive: "true",
      });
      if (search.trim()) params.set("search", normalizeStudentSearchInput(search));
      if (classLevel) params.set("classLevel", classLevel);
      if (section) params.set("section", section);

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
  }, [page, search, classLevel, section]);

  useEffect(() => {
    void fetchStudents();
  }, [fetchStudents]);

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
  const currentPage = Math.min(page, totalPages);
  const canBulkDownload = Boolean(selectedTerm && classLevel && !bulkRunning);
  const hasActiveFilters = Boolean(search.trim() || classLevel || section);

  function resetFilters() {
    setSearch("");
    setClassLevel("");
    setSection("");
    setPage(1);
  }

  async function handleBulkDownload() {
    if (!selectedTerm || !classLevel) {
      toast.error("Select an exam term and class to download all admit cards");
      return;
    }

    if (data.total === 0) {
      toast.error("No active students match the selected filters");
      return;
    }

    setBulkRunning(true);
    setBulkProgress({ current: 0, total: data.total, studentName: "" });

    try {
      const result = await runAdmitCardBulkDownload({
        filters: {
          classLevel,
          section: section || undefined,
          search,
        },
        term: selectedTerm,
        onProgress: setBulkProgress,
      });

      if (result.failed.length === 0) {
        toast.success(`Downloaded ${result.downloaded} admit card${result.downloaded === 1 ? "" : "s"}`);
      } else {
        toast.error(
          `Downloaded ${result.downloaded} of ${result.downloaded + result.failed.length}. Failed: ${result.failed.map((item) => item.studentId).join(", ")}`
        );
      }
    } catch {
      toast.error("Bulk download could not be completed");
    } finally {
      setBulkRunning(false);
      setBulkProgress(null);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <StudentSearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            disabled={loading || bulkRunning}
          />
          <select
            value={classLevel}
            onChange={(event) => {
              setClassLevel(event.target.value);
              setPage(1);
            }}
            disabled={bulkRunning}
            className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
            disabled={bulkRunning}
            className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">All sections</option>
            {SECTION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <StudentFilterResetButton
            onReset={resetFilters}
            disabled={!hasActiveFilters || bulkRunning}
          />
        </div>
        <div className="flex items-center gap-2 self-end lg:self-auto">
          <button
            type="button"
            onClick={() => void handleBulkDownload()}
            disabled={!canBulkDownload || loading || data.total === 0}
            title={
              bulkRunning && bulkProgress
                ? `Downloading ${bulkProgress.current}/${bulkProgress.total}`
                : "Download all admit cards"
            }
            aria-label={
              bulkRunning && bulkProgress
                ? `Downloading ${bulkProgress.current} of ${bulkProgress.total}`
                : "Download all admit cards"
            }
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-slate-300 bg-slate-900 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          >
            <Download className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {loading ? "Loading…" : `${data.total} active student${data.total === 1 ? "" : "s"}`}
          {!selectedTerm ? " · Select an exam term to enable preview" : null}
          {selectedTerm && !classLevel ? " · Select a class to enable download all" : null}
          {bulkRunning && bulkProgress
            ? ` · Downloading ${bulkProgress.current}/${bulkProgress.total}${bulkProgress.studentName ? ` · ${bulkProgress.studentName}` : ""}`
            : null}
        </p>
      </div>

      <p className="sr-only" aria-live="polite">
        {bulkRunning && bulkProgress
          ? `Downloading admit card ${bulkProgress.current} of ${bulkProgress.total}`
          : ""}
      </p>

      <DataTable
        headers={["Student ID", "Name", "Class", "Section", "Roll", "Preview"]}
        emptyText={loading ? "Loading students…" : "No active students found for this search."}
        hasRows={!loading && data.students.length > 0}
      >
        {data.students.map((student) => (
          <tr key={student.id} className="border-b border-slate-200 dark:border-slate-800">
            <td className="px-3 py-3 font-mono text-sm text-slate-900 dark:text-slate-200 sm:px-4">
              {student.studentId}
            </td>
            <td className="px-3 py-3 text-slate-900 dark:text-slate-200 sm:px-4">{student.name}</td>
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
              {selectedTerm ? (
                <Link
                  href={buildAdmitCardPreviewHref(basePath, student.id, selectedTerm)}
                  className="inline-flex min-h-9 items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Preview
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-9 cursor-not-allowed items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 opacity-60 dark:border-slate-600 dark:text-slate-200"
                >
                  Preview
                </button>
              )}
            </td>
          </tr>
        ))}
      </DataTable>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        disabled={loading || bulkRunning}
      />
    </section>
  );
}
