import type { AdmitCardTermValue } from "@/lib/admit-card-terms";

type BuildAdmitCardPdfUrlInput = {
  studentId: string;
  term: AdmitCardTermValue;
  academicSession?: string;
  download?: boolean;
};

export function buildAdmitCardsListHref(
  basePath: string,
  term?: AdmitCardTermValue | ""
): string {
  if (!term) {
    return basePath;
  }
  const params = new URLSearchParams({ term });
  return `${basePath}?${params.toString()}`;
}

export function buildAdmitCardPdfUrl({
  studentId,
  term,
  academicSession,
  download = false,
}: BuildAdmitCardPdfUrlInput): string {
  const params = new URLSearchParams({ term });
  if (academicSession?.trim()) {
    params.set("academicSession", academicSession.trim());
  }
  if (download) {
    params.set("download", "true");
  }
  return `/api/admit-cards/${studentId}/pdf?${params.toString()}`;
}

export function buildAdmitCardPreviewHref(
  basePath: string,
  studentId: string,
  term: AdmitCardTermValue,
  academicSession?: string
): string {
  const params = new URLSearchParams({ term });
  if (academicSession?.trim()) {
    params.set("academicSession", academicSession.trim());
  }
  return `${basePath}/${studentId}/preview?${params.toString()}`;
}

export function buildAdmitCardFilename(
  studentDisplayId: string,
  term: AdmitCardTermValue
): string {
  return `${studentDisplayId}-admit-card-${term}.pdf`;
}
