import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { canManageStudentsApi } from "@/lib/auth-roles";
import { connectDB } from "@/lib/db";
import {
  createClassSchema,
  updateClassSchema,
  type CreateClassInput,
  type UpdateClassInput,
} from "@/lib/class-schemas";
import { CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE } from "@/lib/class-messages";
import {
  countStudentsForClass,
  toClassSummary,
  type ClassSummary,
} from "@/lib/class-query";
import type { UserRole } from "@/lib/roles";
import { SchoolClass } from "@/models/SchoolClass";

export type MutationSession = {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: UserRole;
  };
};

type MutationResult<T = undefined> =
  | { ok: true; class?: T }
  | { ok: false; status: number; message: string };

type CreateClassMutationInput = {
  session: MutationSession;
  data: CreateClassInput;
  request?: Request;
};

type UpdateClassMutationInput = {
  session: MutationSession;
  id: string;
  patch: UpdateClassInput;
  request?: Request;
};

export async function createClass(
  input: CreateClassMutationInput
): Promise<MutationResult<ClassSummary>> {
  const { session, request } = input;
  if (!canManageStudentsApi(session.user.role)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const parsed = createClassSchema.safeParse(input.data);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid payload";
    return { ok: false, status: 400, message };
  }

  const data = parsed.data;
  await connectDB();

  const existingCode = await SchoolClass.findOne({ classCode: data.classCode }).select("_id").lean();
  if (existingCode) {
    return { ok: false, status: 409, message: "Class code already in use" };
  }

  const maxSort = await SchoolClass.findOne().sort({ sortOrder: -1 }).select("sortOrder").lean();
  const sortOrder = data.sortOrder ?? (maxSort?.sortOrder ?? 0) + 1;

  try {
    const schoolClass = await SchoolClass.create({
      name: data.name,
      classCode: data.classCode,
      sectionCapacity: data.sectionCapacity,
      sortOrder,
      isActive: true,
    });

    await writeAuditLog({
      actor: sessionToActor(session),
      action: "class.create",
      summary: `Added class ${schoolClass.name} (code ${schoolClass.classCode})`,
      target: { type: "class", id: String(schoolClass._id), label: schoolClass.name },
      metadata: { source: request ? "api" : "server-action" },
      request,
    });

    return { ok: true, class: toClassSummary(schoolClass) };
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as { code?: number }).code === 11000) {
      return { ok: false, status: 409, message: "Class code already in use" };
    }
    throw error;
  }
}

export async function updateClass(
  input: UpdateClassMutationInput
): Promise<MutationResult<ClassSummary>> {
  const { session, id, patch, request } = input;
  if (!canManageStudentsApi(session.user.role)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const parsed = updateClassSchema.safeParse(patch);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid payload";
    return { ok: false, status: 400, message };
  }

  const data = parsed.data;
  await connectDB();

  const schoolClass = await SchoolClass.findById(id);
  if (!schoolClass) {
    return { ok: false, status: 404, message: "Class not found" };
  }

  if (data.classCode !== undefined && data.classCode !== schoolClass.classCode) {
    const existingCode = await SchoolClass.findOne({
      classCode: data.classCode,
      _id: { $ne: schoolClass._id },
    })
      .select("_id")
      .lean();
    if (existingCode) {
      return { ok: false, status: 409, message: "Class code already in use" };
    }
  }

  const updates: Record<string, unknown> = {};
  const changedFields: string[] = [];

  if (data.name !== undefined && data.name !== schoolClass.name) {
    updates.name = data.name;
    changedFields.push("name");
  }
  if (data.classCode !== undefined && data.classCode !== schoolClass.classCode) {
    updates.classCode = data.classCode;
    changedFields.push("classCode");
  }
  if (data.sectionCapacity !== undefined && data.sectionCapacity !== schoolClass.sectionCapacity) {
    updates.sectionCapacity = data.sectionCapacity;
    changedFields.push("sectionCapacity");
  }
  if (data.sortOrder !== undefined && data.sortOrder !== schoolClass.sortOrder) {
    updates.sortOrder = data.sortOrder;
    changedFields.push("sortOrder");
  }
  if (data.isActive !== undefined && data.isActive !== schoolClass.isActive) {
    if (data.isActive === false) {
      const studentCount = await countStudentsForClass(
        String(schoolClass._id),
        schoolClass.classCode
      );
      if (studentCount > 0) {
        return { ok: false, status: 409, message: CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE };
      }
    }

    updates.isActive = data.isActive;
    changedFields.push("isActive");
  }

  if (changedFields.length === 0) {
    return { ok: true, class: toClassSummary(schoolClass) };
  }

  const updated = await SchoolClass.findByIdAndUpdate(
    schoolClass._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return { ok: false, status: 404, message: "Class not found" };
  }

  let summary = `Updated class ${updated.name} (code ${updated.classCode})`;
  if (changedFields.length === 1 && changedFields[0] === "isActive") {
    summary = updated.isActive
      ? `Activated class ${updated.name}`
      : `Deactivated class ${updated.name}`;
  }

  await writeAuditLog({
    actor: sessionToActor(session),
    action: "class.update",
    summary,
    target: { type: "class", id: String(updated._id), label: updated.name },
    metadata: { changedFields, source: request ? "api" : "server-action" },
    request,
  });

  return { ok: true, class: toClassSummary(updated) };
}
