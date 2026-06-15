import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canManageStudentsApi } from "@/lib/auth-roles";
import { queryStudentAuditHistory } from "@/lib/student-audit-history";
import { getStudentById } from "@/lib/student-query";

type Context = {
  params: Promise<{ id: string }>;
};

function parsePositiveInt(value: string | null, fallback: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(Math.floor(n), max);
}

export async function GET(request: Request, context: Context) {
  const session = await auth();
  if (!session || !canManageStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const student = await getStudentById(id);
  if (!student) {
    return NextResponse.json({ message: "Student not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const result = await queryStudentAuditHistory({
    role: session.user.role,
    userId: session.user.id,
    studentId: id,
    page: parsePositiveInt(searchParams.get("page"), 1, 100),
    limit: parsePositiveInt(searchParams.get("limit"), 20, 50),
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({
    logs: result.logs,
    pagination: result.pagination,
  });
}
