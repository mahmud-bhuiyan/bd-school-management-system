import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAdmitCardPreviewData } from "@/lib/admit-card-preview";
import AdmitCardPreviewPanel from "@/components/dashboard/admit-card-preview-panel";

type PageProps = {
  params: Promise<{ studentId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const BASE_PATH = "/dashboard/superadmin/admit-cards";

export default async function SuperadminAdmitCardPreviewPage({ params, searchParams }: PageProps) {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  const { studentId } = await params;
  const query = await searchParams;
  const urlParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") urlParams.set(key, value);
  }

  const result = await getAdmitCardPreviewData(studentId, urlParams);
  if (!result.ok) {
    redirect(BASE_PATH);
  }

  return (
    <AdmitCardPreviewPanel
      basePath={BASE_PATH}
      studentId={result.data.studentId}
      studentDisplayId={result.data.studentDisplayId}
      studentName={result.data.studentName}
      term={result.data.term}
      academicSession={result.data.academicSession}
      academicSessionOverride={result.data.academicSessionOverride}
    />
  );
}
