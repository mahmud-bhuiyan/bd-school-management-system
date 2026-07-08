import { parseAdmitCardPdfQuery } from "@/lib/admit-card-schemas";
import type { AdmitCardTermValue } from "@/lib/admit-card-terms";
import { getStudentById } from "@/lib/student-query";

export type AdmitCardPreviewData = {
  studentId: string;
  studentDisplayId: string;
  studentName: string;
  term: AdmitCardTermValue;
  academicSession: number;
  academicSessionOverride?: string;
};

export async function getAdmitCardPreviewData(
  studentId: string,
  searchParams: URLSearchParams
): Promise<
  | { ok: true; data: AdmitCardPreviewData }
  | { ok: false; message: string }
> {
  const parsed = parseAdmitCardPdfQuery(searchParams);
  if (!parsed.ok) {
    return { ok: false, message: parsed.message };
  }

  const student = await getStudentById(studentId);
  if (!student) {
    return { ok: false, message: "Student not found" };
  }

  if (!student.isActive) {
    return { ok: false, message: "Admit cards are only available for active students" };
  }

  return {
    ok: true,
    data: {
      studentId: student.id,
      studentDisplayId: student.studentId,
      studentName: student.name,
      term: parsed.data.term,
      academicSession: student.academicSession,
      academicSessionOverride: parsed.data.academicSession
        ? String(parsed.data.academicSession)
        : undefined,
    },
  };
}
