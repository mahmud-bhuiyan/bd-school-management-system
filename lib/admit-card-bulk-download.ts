import type { AdmitCardTermValue } from "@/lib/admit-card-terms";
import { buildAdmitCardFilename, buildAdmitCardPdfUrl } from "@/lib/admit-card-url";
import type { StudentSummary } from "@/lib/student-mutations";

export type AdmitCardBulkFilters = {
  classLevel: string;
  section?: string;
  search?: string;
};

export type AdmitCardBulkDownloadProgress = {
  current: number;
  total: number;
  studentName: string;
};

export type AdmitCardBulkDownloadResult = {
  downloaded: number;
  failed: Array<{ studentId: string; name: string }>;
};

type ListResponse = {
  students: StudentSummary[];
  total: number;
  page: number;
  limit: number;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function fetchStudentsPage(
  filters: AdmitCardBulkFilters,
  page: number
): Promise<ListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: "50",
    isActive: "true",
    classLevel: filters.classLevel,
  });
  if (filters.section) params.set("section", filters.section);
  if (filters.search?.trim()) params.set("search", filters.search.trim());

  const response = await fetch(`/api/students?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Could not load students for bulk download");
  }
  return (await response.json()) as ListResponse;
}

export async function fetchAllStudentsForBulk(
  filters: AdmitCardBulkFilters
): Promise<StudentSummary[]> {
  const firstPage = await fetchStudentsPage(filters, 1);
  const students = [...firstPage.students];
  const totalPages = Math.max(1, Math.ceil(firstPage.total / firstPage.limit));

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await fetchStudentsPage(filters, page);
    students.push(...nextPage.students);
  }

  return students;
}

async function downloadStudentAdmitCard(
  student: StudentSummary,
  term: AdmitCardTermValue
): Promise<boolean> {
  const url = buildAdmitCardPdfUrl({
    studentId: student.id,
    term,
    download: true,
  });
  const filename = buildAdmitCardFilename(student.studentId, term);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        if (attempt === 0) continue;
        return false;
      }
      const blob = await response.blob();
      triggerBrowserDownload(blob, filename);
      return true;
    } catch {
      if (attempt === 1) return false;
    }
  }

  return false;
}

export async function runAdmitCardBulkDownload({
  filters,
  term,
  onProgress,
  delayMs = 400,
}: {
  filters: AdmitCardBulkFilters;
  term: AdmitCardTermValue;
  onProgress?: (progress: AdmitCardBulkDownloadProgress) => void;
  delayMs?: number;
}): Promise<AdmitCardBulkDownloadResult> {
  const students = await fetchAllStudentsForBulk(filters);
  const failed: AdmitCardBulkDownloadResult["failed"] = [];
  let downloaded = 0;

  for (let index = 0; index < students.length; index += 1) {
    const student = students[index];
    onProgress?.({
      current: index + 1,
      total: students.length,
      studentName: student.name,
    });

    const ok = await downloadStudentAdmitCard(student, term);
    if (ok) {
      downloaded += 1;
    } else {
      failed.push({ studentId: student.studentId, name: student.name });
    }

    if (index < students.length - 1) {
      await sleep(delayMs);
    }
  }

  return { downloaded, failed };
}
