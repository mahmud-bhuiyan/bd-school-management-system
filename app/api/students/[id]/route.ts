import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canListStudentsApi, canManageStudentsApi } from "@/lib/auth-roles";
import { updateStudent } from "@/lib/student-mutations";
import { getStudentById } from "@/lib/student-query";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  const session = await auth();
  if (!session || !canListStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const student = await getStudentById(id);
  if (!student) {
    return NextResponse.json({ message: "Student not found" }, { status: 404 });
  }

  return NextResponse.json({ student });
}

export async function PUT(request: Request, context: Context) {
  const session = await auth();
  if (!session || !canManageStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();

  const result = await updateStudent({
    session,
    id,
    patch: body,
    request,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ student: result.student });
}
