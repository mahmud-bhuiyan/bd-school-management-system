import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canManageStudentsApi } from "@/lib/auth-roles";
import { updateClass } from "@/lib/class-mutations";
import { getClassById } from "@/lib/class-query";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  const session = await auth();
  if (!session || !canManageStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const schoolClass = await getClassById(id);
  if (!schoolClass) {
    return NextResponse.json({ message: "Class not found" }, { status: 404 });
  }

  return NextResponse.json({ class: schoolClass });
}

export async function PUT(request: Request, context: Context) {
  const session = await auth();
  if (!session || !canManageStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();

  const result = await updateClass({ session, id, patch: body, request });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ class: result.class });
}
