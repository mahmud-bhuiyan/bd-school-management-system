import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canManageUsersApi } from "@/lib/auth-roles";
import { connectDB } from "@/lib/db";
import { createManagedUser } from "@/lib/user-mutations";
import { User } from "@/models/User";

export async function GET(request: Request) {
  const session = await auth();
  if (!session || !canManageUsersApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role");
  const filter =
    session.user.role === "admin"
      ? { role: "teacher" as const }
      : role
        ? { role }
        : {};

  await connectDB();
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .select("name email role isActive createdAt");

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    name?: string;
    email?: string;
    password?: string;
    role?: "admin" | "teacher";
  };

  const result = await createManagedUser({
    session,
    name: body.name ?? "",
    email: body.email ?? "",
    password: body.password ?? "",
    role: body.role,
    request,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ user: result.user }, { status: 201 });
}
