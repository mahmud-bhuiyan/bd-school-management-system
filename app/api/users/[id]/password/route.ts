import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { changeUserPassword } from "@/lib/user-password";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: Context) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (session.user.id !== id) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    currentPassword?: string;
    newPassword?: string;
  };

  const currentPassword = body.currentPassword?.trim() ?? "";
  const newPassword = body.newPassword?.trim() ?? "";
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ message: "Missing fields" }, { status: 400 });
  }

  const result = await changeUserPassword(id, currentPassword, newPassword);
  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "password.change",
    summary: `${session.user.name ?? "User"} changed their password`,
    target: { type: "user", id, label: session.user.email ?? undefined },
    request,
  });

  return NextResponse.json({ message: "Password updated" });
}
