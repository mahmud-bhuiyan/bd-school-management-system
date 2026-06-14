import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { canManageUsersApi } from "@/lib/auth-roles";
import { connectDB } from "@/lib/db";
import type { UserRole } from "@/lib/roles";
import { User } from "@/models/User";

export type MutationSession = {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: UserRole;
  };
};

type MutationResult<T = undefined> =
  | { ok: true; user?: T }
  | { ok: false; status: number; message: string };

export type ManagedUserSummary = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
};

type CreateManagedUserInput = {
  session: MutationSession;
  name: string;
  email: string;
  password: string;
  role?: "admin" | "teacher";
  request?: Request;
};

type UpdateManagedUserInput = {
  session: MutationSession;
  id: string;
  patch: {
    name?: string;
    email?: string;
    isActive?: boolean;
  };
  expectedRole?: "admin" | "teacher";
  request?: Request;
};

type DeleteManagedUserInput = {
  session: MutationSession;
  id: string;
  request?: Request;
};

export async function createManagedUser(
  input: CreateManagedUserInput
): Promise<MutationResult<ManagedUserSummary>> {
  const { session, request } = input;
  if (!canManageUsersApi(session.user.role)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password.trim();
  const role =
    session.user.role === "admin" ? ("teacher" as const) : (input.role ?? undefined);

  if (!name || !email || password.length < 6 || !role) {
    return { ok: false, status: 400, message: "Invalid payload" };
  }

  if (session.user.role === "admin" && role !== "teacher") {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  await connectDB();
  const existing = await User.findOne({ email });
  if (existing) {
    return { ok: false, status: 409, message: "Email already exists" };
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    createdBy: session.user.id,
  });

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "user.create",
    summary: `Created ${role} account for ${email}`,
    target: { type: "user", id: String(user._id), label: email },
    targetRole: role,
    metadata: { source: request ? "api" : "server-action" },
    request,
  });

  return {
    ok: true,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
  };
}

export async function updateManagedUser(
  input: UpdateManagedUserInput
): Promise<MutationResult> {
  const { session, id, patch, expectedRole, request } = input;
  if (!canManageUsersApi(session.user.role)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  await connectDB();
  const user = await User.findById(id);
  if (!user) {
    return { ok: false, status: 404, message: "User not found" };
  }
  if (user.role === "superadmin") {
    return { ok: false, status: 403, message: "Cannot modify superadmin" };
  }
  if (expectedRole && user.role !== expectedRole) {
    return { ok: false, status: 404, message: "User not found" };
  }
  if (session.user.role === "admin" && user.role !== "teacher") {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  const changedFields: string[] = [];

  if (typeof patch.name === "string" && patch.name.trim()) {
    user.name = patch.name.trim();
    changedFields.push("name");
  }
  if (typeof patch.email === "string" && patch.email.trim()) {
    const nextEmail = patch.email.trim().toLowerCase();
    const taken = await User.findOne({ email: nextEmail, _id: { $ne: user._id } });
    if (taken) {
      return { ok: false, status: 409, message: "Email already in use" };
    }
    user.email = nextEmail;
    changedFields.push("email");
  }
  if (typeof patch.isActive === "boolean") {
    user.isActive = patch.isActive;
    changedFields.push("isActive");
  }

  if (changedFields.length === 0) {
    return { ok: false, status: 400, message: "No fields to update" };
  }

  await user.save();

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "user.update",
    summary: `Updated ${user.role} account ${user.email}`,
    target: { type: "user", id: String(user._id), label: user.email },
    targetRole: user.role,
    metadata: { changedFields, source: request ? "api" : "server-action" },
    request,
  });

  return { ok: true };
}

export async function deleteManagedUser(
  input: DeleteManagedUserInput
): Promise<MutationResult> {
  const { session, id, request } = input;
  if (session.user.role !== "superadmin") {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  await connectDB();
  const user = await User.findById(id);
  if (!user) {
    return { ok: false, status: 404, message: "User not found" };
  }
  if (user.role === "superadmin") {
    return { ok: false, status: 403, message: "Cannot delete superadmin" };
  }

  const email = user.email;
  const role = user.role;
  const userId = String(user._id);

  await user.deleteOne();

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "user.delete",
    summary: `Deleted ${role} account ${email}`,
    target: { type: "user", id: userId, label: email },
    targetRole: role,
    visibility: "system",
    request,
  });

  return { ok: true };
}
