import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { connectDB } from "@/lib/db";
import { USER_PHONE_DIGITS, USER_PHONE_REGEX } from "@/lib/user-phone";
import { User } from "@/models/User";

const patchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.preprocess(
    (val) => (val === null || val === undefined ? undefined : String(val).trim()),
    z
      .union([
        z.literal(""),
        z.string().regex(USER_PHONE_REGEX, `Phone must be exactly ${USER_PHONE_DIGITS} digits or left blank`),
      ])
      .optional()
  ),
});

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const user = await User.findById(session.user.id).select("name email role phone").lean();
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? "",
  });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors.phone?.[0] ?? "Invalid body";
    return NextResponse.json({ message: msg, issues: parsed.error.flatten() }, { status: 400 });
  }

  const patch = parsed.data;
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ message: "No fields to update" }, { status: 400 });
  }

  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  if (typeof patch.name === "string") {
    user.name = patch.name;
  }
  if (typeof patch.email === "string") {
    const nextEmail = patch.email.toLowerCase();
    const taken = await User.findOne({ email: nextEmail, _id: { $ne: user._id } });
    if (taken) {
      return NextResponse.json({ message: "Email already in use" }, { status: 409 });
    }
    user.email = nextEmail;
  }
  if (patch.phone !== undefined) {
    user.phone = patch.phone === "" ? undefined : patch.phone;
  }

  await user.save();
  await User.collection.updateOne({ _id: user._id }, { $unset: { phoneCountryCode: "" } });

  const changedFields = Object.keys(patch);

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "profile.update",
    summary: `${user.name} updated their profile`,
    target: { type: "user", id: String(user._id), label: user.email },
    metadata: { changedFields },
    request,
  });

  return NextResponse.json({
    message: "Profile updated",
    user: {
      name: user.name,
      email: user.email,
      phone: user.phone ?? "",
    },
  });
}
