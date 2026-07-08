import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { canAccessAdmitCardApi } from "@/lib/auth-roles";
import { buildAdmitCardPdf } from "@/lib/admit-card-pdf";
import { parseAdmitCardPdfQuery } from "@/lib/admit-card-schemas";
import { buildAdmitCardFilename } from "@/lib/admit-card-url";
import { listClasses } from "@/lib/class-query";
import { getSchoolPublicContext } from "@/lib/public-site-queries";
import { getStudentById } from "@/lib/student-query";

type Context = {
  params: Promise<{ studentId: string }>;
};

export async function GET(request: Request, context: Context) {
  const session = await auth();
  if (!session || !canAccessAdmitCardApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = parseAdmitCardPdfQuery(searchParams);
  if (!parsed.ok) {
    return NextResponse.json({ message: parsed.message }, { status: 400 });
  }

  const { studentId } = await context.params;
  const student = await getStudentById(studentId);
  if (!student) {
    return NextResponse.json({ message: "Student not found" }, { status: 404 });
  }

  if (!student.isActive) {
    return NextResponse.json({ message: "Admit cards are only available for active students" }, { status: 400 });
  }

  const [school, classes] = await Promise.all([
    getSchoolPublicContext(),
    listClasses({ activeOnly: false }),
  ]);

  const pdfBuffer = await buildAdmitCardPdf({
    student,
    school,
    classes,
    term: parsed.data.term,
    academicSession: parsed.data.academicSession,
  });

  const isDownload = searchParams.get("download") === "true";
  const filename = buildAdmitCardFilename(student.studentId, parsed.data.term);
  const disposition = isDownload ? "attachment" : "inline";

  if (isDownload) {
    await writeAuditLog({
      actor: sessionToActor(session),
      action: "admit_card.download",
      summary: `${session.user.name ?? "User"} downloaded admit card for ${student.name} (${student.studentId})`,
      target: { type: "student", id: student.id, label: student.name },
      metadata: {
        term: parsed.data.term,
        academicSession: parsed.data.academicSession ?? student.academicSession,
        studentId: student.studentId,
      },
      request,
    });
  }

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
