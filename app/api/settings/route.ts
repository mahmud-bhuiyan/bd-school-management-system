import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SchoolSettings } from "@/models/SchoolSettings";

export async function GET() {
  const session = await auth();
  if (!session || (session.user.role !== "superadmin" && session.user.role !== "admin")) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const settings = await SchoolSettings.findOne();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session || (session.user.role !== "superadmin" && session.user.role !== "admin")) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as Record<string, unknown>;

  await connectDB();
  const settings = await SchoolSettings.findOneAndUpdate({}, body, {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
  });

  return NextResponse.json({ settings });
}
