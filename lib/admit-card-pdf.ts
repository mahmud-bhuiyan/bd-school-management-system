import { format } from "date-fns";
import {
  type AdmitCardDocumentProps,
  renderAdmitCardPdfBuffer,
} from "@/components/pdf/admit-card-document";
import type { AdmitCardTermValue } from "@/lib/admit-card-terms";
import { classLabelFromMap } from "@/lib/student-class-levels";
import type { ClassSummary } from "@/lib/class-query";
import type { SchoolPublicContext } from "@/lib/public-site-queries";
import type { StudentSummary } from "@/lib/student-mutations";

export type BuildAdmitCardPdfInput = {
  student: StudentSummary;
  school: SchoolPublicContext;
  classes: ClassSummary[];
  term: AdmitCardTermValue;
  academicSession?: number;
};

function formatDateOfBirth(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, "dd MMMM yyyy");
}

export function buildAdmitCardDocumentProps(
  input: BuildAdmitCardPdfInput
): AdmitCardDocumentProps {
  const session = input.academicSession ?? input.student.academicSession;

  return {
    schoolName: input.school.schoolName,
    logoUrl: input.school.logoUrl || undefined,
    address: input.school.address || undefined,
    contactPhone: input.school.contactPhone || undefined,
    primaryColor: input.school.primaryColor,
    studentName: input.student.name,
    studentNameBn: input.student.nameBn,
    fatherName: input.student.fatherName,
    motherName: input.student.motherName,
    className: classLabelFromMap(input.student.classLevel, input.classes),
    section: input.student.section,
    roll: input.student.roll,
    studentId: input.student.studentId,
    dateOfBirth: formatDateOfBirth(input.student.dateOfBirth),
    gender: input.student.gender,
    term: input.term,
    academicSession: session,
  };
}

export async function buildAdmitCardPdf(input: BuildAdmitCardPdfInput): Promise<Buffer> {
  const props = buildAdmitCardDocumentProps(input);
  return renderAdmitCardPdfBuffer(props);
}
