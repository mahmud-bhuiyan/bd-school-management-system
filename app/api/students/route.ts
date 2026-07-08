import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canListStudentsApi, canManageStudentsApi } from "@/lib/auth-roles";
import { createStudent } from "@/lib/student-mutations";
import { listStudents } from "@/lib/student-query";

export async function GET(request: Request) {
  const session = await auth();
  if (!session || !canListStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const classLevelParam = searchParams.get("classLevel");
  const academicSessionParam = searchParams.get("academicSession");
  const isActiveParam = searchParams.get("isActive");
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");

  let isActive: boolean | undefined;
  if (isActiveParam === "true") isActive = true;
  if (isActiveParam === "false") isActive = false;

  const result = await listStudents({
    search: searchParams.get("search") ?? undefined,
    classLevel: classLevelParam ? Number(classLevelParam) : undefined,
    section: searchParams.get("section") ?? undefined,
    academicSession: academicSessionParam ? Number(academicSessionParam) : undefined,
    isActive,
    page: pageParam ? Number(pageParam) : undefined,
    limit: limitParam ? Number(limitParam) : undefined,
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session || !canManageStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = await createStudent({
    session,
    data: body,
    request,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ student: result.student }, { status: 201 });
}
