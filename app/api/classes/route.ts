import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canListStudentsApi, canManageStudentsApi } from "@/lib/auth-roles";
import { createClass } from "@/lib/class-mutations";
import { listClasses } from "@/lib/class-query";

export async function GET(request: Request) {
  const session = await auth();
  if (!session || !canListStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get("active") === "true";

  const classes = await listClasses({ activeOnly });
  return NextResponse.json({ classes });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session || !canManageStudentsApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = await createClass({ session, data: body, request });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ class: result.class }, { status: 201 });
}
