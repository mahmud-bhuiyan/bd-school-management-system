import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canManageUsersApi } from "@/lib/auth-roles";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(request: Request, context: Context) {
  const session = await auth();
  if (!session || !canManageUsersApi(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    isActive?: boolean;
  };

  await connectDB();
  const user = await User.findById(id);
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }
  if (user.role === "superadmin") {
    return NextResponse.json({ message: "Cannot modify superadmin" }, { status: 403 });
  }
  if (session.user.role === "admin" && user.role !== "teacher") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  if (typeof body.name === "string" && body.name.trim()) {
    user.name = body.name.trim();
  }
  if (typeof body.email === "string" && body.email.trim()) {
    const nextEmail = body.email.trim().toLowerCase();
    const taken = await User.findOne({ email: nextEmail, _id: { $ne: user._id } });
    if (taken) {
      return NextResponse.json({ message: "Email already in use" }, { status: 409 });
    }
    user.email = nextEmail;
  }
  if (typeof body.isActive === "boolean") {
    user.isActive = body.isActive;
  }

  await user.save();
  return NextResponse.json({ message: "User updated" });
}

export async function DELETE(_request: Request, context: Context) {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await connectDB();
  const user = await User.findById(id);
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }
  if (user.role === "superadmin") {
    return NextResponse.json({ message: "Cannot delete superadmin" }, { status: 403 });
  }

  await user.deleteOne();
  return NextResponse.json({ message: "User deleted" });
}
