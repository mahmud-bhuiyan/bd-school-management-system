import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canManageUsersApi } from "@/lib/auth-roles";
import { connectDB } from "@/lib/db";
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
  if (!session || !canManageUsersApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    name?: string;
    email?: string;
    password?: string;
    role?: "admin" | "teacher";
  };

  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password?.trim();
  const role =
    session.user.role === "admin"
      ? ("teacher" as const)
      : body.role;

  if (!name || !email || !password || password.length < 6 || !role) {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }

  if (session.user.role === "admin" && role !== "teacher") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json({ message: "Email already exists" }, { status: 409 });
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    createdBy: session.user.id,
  });

  return NextResponse.json(
    {
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    },
    { status: 201 }
  );
}
