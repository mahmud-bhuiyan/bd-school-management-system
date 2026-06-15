import { sessionToActor, writeAuditLog } from "@/lib/audit-log";
import { canManageStudentsApi } from "@/lib/auth-roles";
import { connectDB } from "@/lib/db";
import { generateStudentId } from "@/lib/student-id";
import { assignStudentPlacement } from "@/lib/student-placement";
import {
  createStudentSchema,
  parseDateInput,
  updateStudentSchema,
  type CreateStudentInput,
  type UpdateStudentInput,
} from "@/lib/student-schemas";
import type { UserRole } from "@/lib/roles";
import { SchoolClass } from "@/models/SchoolClass";
import { Student } from "@/models/Student";

export type MutationSession = {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: UserRole;
  };
};

type MutationResult<T = undefined> =
  | { ok: true; student?: T }
  | { ok: false; status: number; message: string };

export type StudentSummary = {
  id: string;
  studentId: string;
  name: string;
  nameBn?: string;
  dateOfBirth?: string;
  gender: string;
  bloodGroup?: string;
  birthRegistrationNumber: string;
  fatherName: string;
  motherName: string;
  fatherNid?: string;
  motherNid?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  phone: string;
  emergencyContactPhone: string;
  presentAddress: string;
  permanentAddress: string;
  classId?: string;
  classLevel: number;
  section: string;
  roll: number;
  academicSession: number;
  admissionDate: string;
  isActive: boolean;
};

type CreateStudentMutationInput = {
  session: MutationSession;
  data: CreateStudentInput;
  request?: Request;
};

type UpdateStudentMutationInput = {
  session: MutationSession;
  id: string;
  patch: UpdateStudentInput;
  request?: Request;
};

function toStudentSummary(student: {
  _id: unknown;
  studentId: string;
  name: string;
  nameBn?: string;
  dateOfBirth?: Date;
  gender: string;
  bloodGroup?: string;
  birthRegistrationNumber: string;
  fatherName: string;
  motherName: string;
  fatherNid?: string;
  motherNid?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  phone?: string;
  emergencyContactPhone?: string;
  presentAddress?: string;
  permanentAddress?: string;
  address?: string;
  classId?: unknown;
  classLevel: number;
  section: string;
  roll: number;
  academicSession: number;
  admissionDate: Date;
  isActive: boolean;
}): StudentSummary {
  const legacyAddress = student.address?.trim() ?? "";
  const presentAddress = student.presentAddress?.trim() || legacyAddress;
  const permanentAddress = student.permanentAddress?.trim() || legacyAddress;

  return {
    id: String(student._id),
    studentId: student.studentId,
    name: student.name,
    nameBn: student.nameBn,
    dateOfBirth: student.dateOfBirth?.toISOString(),
    gender: student.gender,
    bloodGroup: student.bloodGroup,
    birthRegistrationNumber: student.birthRegistrationNumber ?? "",
    fatherName: student.fatherName,
    motherName: student.motherName,
    fatherNid: student.fatherNid,
    motherNid: student.motherNid,
    fatherOccupation: student.fatherOccupation,
    motherOccupation: student.motherOccupation,
    phone: student.phone ?? "",
    emergencyContactPhone: student.emergencyContactPhone ?? "",
    presentAddress,
    permanentAddress,
    classId: student.classId ? String(student.classId) : undefined,
    classLevel: student.classLevel,
    section: student.section,
    roll: student.roll,
    academicSession: student.academicSession,
    admissionDate: student.admissionDate.toISOString(),
    isActive: student.isActive,
  };
}

function readStoredString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value.trim() : "";
}

function readPresentAddress(record: Record<string, unknown>): string {
  return readStoredString(record, "presentAddress") || readStoredString(record, "address");
}

function readPermanentAddress(record: Record<string, unknown>): string {
  return readStoredString(record, "permanentAddress") || readStoredString(record, "address");
}

function normalizeOptionalString(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function dateInputValue(value?: Date | null): string | undefined {
  if (!value) return undefined;
  return value.toISOString().slice(0, 10);
}

function datesEqual(current?: Date | null, next?: string): boolean {
  if (!current && !next) return true;
  if (!current || !next) return false;
  return dateInputValue(current) === next.slice(0, 10);
}

async function assertUniqueRoll(
  academicSession: number,
  classLevel: number,
  section: string,
  roll: number,
  excludeId?: string
): Promise<boolean> {
  const filter: Record<string, unknown> = {
    academicSession,
    classLevel,
    section,
    roll,
  };
  if (excludeId) {
    filter._id = { $ne: excludeId };
  }
  const existing = await Student.findOne(filter).select("_id").lean();
  return !existing;
}

export async function createStudent(
  input: CreateStudentMutationInput
): Promise<MutationResult<StudentSummary>> {
  const { session, request } = input;
  if (!canManageStudentsApi(session.user.role)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const parsed = createStudentSchema.safeParse(input.data);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid payload";
    return { ok: false, status: 400, message };
  }

  const data = parsed.data;

  await connectDB();

  const schoolClass = await SchoolClass.findById(data.classId).lean();
  if (!schoolClass || !schoolClass.isActive) {
    return { ok: false, status: 400, message: "Invalid or inactive class" };
  }

  const placementResult = await assignStudentPlacement(schoolClass.classCode);
  if (!placementResult.ok) {
    return { ok: false, status: 409, message: placementResult.message };
  }

  const { section, roll, academicSession } = placementResult.placement;

  const rollAvailable = await assertUniqueRoll(
    academicSession,
    schoolClass.classCode,
    section,
    roll
  );
  if (!rollAvailable) {
    return {
      ok: false,
      status: 409,
      message: "Could not assign roll number — please try again",
    };
  }

  let studentId: string;
  try {
    studentId = await generateStudentId(academicSession, schoolClass.classCode);
  } catch {
    return { ok: false, status: 400, message: "Could not generate student ID" };
  }

  const admissionDate = parseDateInput(data.admissionDate) ?? new Date();
  const dateOfBirth = parseDateInput(data.dateOfBirth);
  if (!dateOfBirth) {
    return { ok: false, status: 400, message: "Invalid date of birth" };
  }

  try {
    const student = await Student.create({
      studentId,
      name: data.name,
      nameBn: data.nameBn,
      dateOfBirth,
      gender: data.gender,
      bloodGroup: data.bloodGroup,
      birthRegistrationNumber: data.birthRegistrationNumber,
      fatherName: data.fatherName,
      motherName: data.motherName,
      fatherNid: data.fatherNid,
      motherNid: data.motherNid,
      fatherOccupation: data.fatherOccupation,
      motherOccupation: data.motherOccupation,
      phone: data.phone,
      emergencyContactPhone: data.emergencyContactPhone,
      presentAddress: data.presentAddress,
      permanentAddress: data.permanentAddress,
      classId: schoolClass._id,
      classLevel: schoolClass.classCode,
      section,
      roll,
      academicSession,
      admissionDate,
      createdBy: session.user.id,
    });

    await writeAuditLog({
      actor: sessionToActor(session),
      action: "student.create",
      summary: `Registered student ${student.name} (${student.studentId}) — ${section}, roll ${roll}`,
      target: { type: "student", id: String(student._id), label: student.studentId },
      metadata: {
        source: request ? "api" : "server-action",
        section,
        roll,
        academicSession,
      },
      request,
    });

    return { ok: true, student: toStudentSummary(student) };
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as { code?: number }).code === 11000) {
      return { ok: false, status: 409, message: "Student ID or roll already exists" };
    }
    throw error;
  }
}

export async function updateStudent(
  input: UpdateStudentMutationInput
): Promise<MutationResult<StudentSummary>> {
  const { session, id, patch, request } = input;
  if (!canManageStudentsApi(session.user.role)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const parsed = updateStudentSchema.safeParse(patch);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid payload";
    return { ok: false, status: 400, message };
  }

  const data = parsed.data;

  await connectDB();
  const student = await Student.findById(id).lean();
  if (!student) {
    return { ok: false, status: 404, message: "Student not found" };
  }

  const stored = student as Record<string, unknown> & typeof student;

  let nextClass = student.classLevel;
  if (data.classId !== undefined) {
    const schoolClassForRoll = await SchoolClass.findById(data.classId).lean();
    if (schoolClassForRoll) {
      nextClass = schoolClassForRoll.classCode;
    }
  } else if (data.classLevel !== undefined) {
    nextClass = data.classLevel;
  }

  const nextSession = data.academicSession ?? student.academicSession;
  const nextSection = data.section ?? student.section;
  const nextRoll = data.roll ?? student.roll;

  if (
    data.academicSession !== undefined ||
    data.classId !== undefined ||
    data.classLevel !== undefined ||
    data.section !== undefined ||
    data.roll !== undefined
  ) {
    const rollAvailable = await assertUniqueRoll(
      nextSession,
      nextClass,
      nextSection,
      nextRoll,
      String(student._id)
    );
    if (!rollAvailable) {
      return {
        ok: false,
        status: 409,
        message: "Roll number already exists in this class, section, and session",
      };
    }
  }

  const updates: Record<string, unknown> = {};
  const changedFields: string[] = [];

  if (data.name !== undefined && data.name !== student.name) {
    updates.name = data.name;
    changedFields.push("name");
  }
  if (data.nameBn !== undefined) {
    const nextNameBn = normalizeOptionalString(data.nameBn);
    const currentNameBn = normalizeOptionalString(student.nameBn);
    if (nextNameBn !== currentNameBn) {
      updates.nameBn = nextNameBn;
      changedFields.push("nameBn");
    }
  }
  if (data.dateOfBirth !== undefined && !datesEqual(student.dateOfBirth, data.dateOfBirth)) {
    const parsedDateOfBirth = parseDateInput(data.dateOfBirth);
    if (!parsedDateOfBirth) {
      return { ok: false, status: 400, message: "Invalid date of birth" };
    }
    updates.dateOfBirth = parsedDateOfBirth;
    changedFields.push("dateOfBirth");
  }
  if (data.gender !== undefined && data.gender !== student.gender) {
    updates.gender = data.gender;
    changedFields.push("gender");
  }
  if (data.bloodGroup !== undefined) {
    const nextBloodGroup = normalizeOptionalString(data.bloodGroup);
    const currentBloodGroup = normalizeOptionalString(student.bloodGroup);
    if (nextBloodGroup !== currentBloodGroup) {
      updates.bloodGroup = nextBloodGroup;
      changedFields.push("bloodGroup");
    }
  }
  if (
    data.birthRegistrationNumber !== undefined &&
    data.birthRegistrationNumber !== (student.birthRegistrationNumber ?? "")
  ) {
    updates.birthRegistrationNumber = data.birthRegistrationNumber;
    changedFields.push("birthRegistrationNumber");
  }
  if (data.fatherName !== undefined && data.fatherName !== student.fatherName) {
    updates.fatherName = data.fatherName;
    changedFields.push("fatherName");
  }
  if (data.motherName !== undefined && data.motherName !== student.motherName) {
    updates.motherName = data.motherName;
    changedFields.push("motherName");
  }
  if (data.fatherNid !== undefined) {
    const next = normalizeOptionalString(data.fatherNid);
    const current = normalizeOptionalString(student.fatherNid);
    if (next !== current) {
      updates.fatherNid = next;
      changedFields.push("fatherNid");
    }
  }
  if (data.motherNid !== undefined) {
    const next = normalizeOptionalString(data.motherNid);
    const current = normalizeOptionalString(student.motherNid);
    if (next !== current) {
      updates.motherNid = next;
      changedFields.push("motherNid");
    }
  }
  if (data.fatherOccupation !== undefined) {
    const next = normalizeOptionalString(data.fatherOccupation);
    const current = normalizeOptionalString(student.fatherOccupation);
    if (next !== current) {
      updates.fatherOccupation = next;
      changedFields.push("fatherOccupation");
    }
  }
  if (data.motherOccupation !== undefined) {
    const next = normalizeOptionalString(data.motherOccupation);
    const current = normalizeOptionalString(student.motherOccupation);
    if (next !== current) {
      updates.motherOccupation = next;
      changedFields.push("motherOccupation");
    }
  }
  if (data.phone !== undefined && data.phone !== readStoredString(stored, "phone")) {
    updates.phone = data.phone;
    changedFields.push("phone");
  }
  if (
    data.emergencyContactPhone !== undefined &&
    data.emergencyContactPhone !== readStoredString(stored, "emergencyContactPhone")
  ) {
    updates.emergencyContactPhone = data.emergencyContactPhone;
    changedFields.push("emergencyContactPhone");
  }
  if (data.presentAddress !== undefined && data.presentAddress !== readPresentAddress(stored)) {
    updates.presentAddress = data.presentAddress;
    changedFields.push("presentAddress");
  }
  if (
    data.permanentAddress !== undefined &&
    data.permanentAddress !== readPermanentAddress(stored)
  ) {
    updates.permanentAddress = data.permanentAddress;
    changedFields.push("permanentAddress");
  }
  if (data.classId !== undefined) {
    const currentClassId = student.classId ? String(student.classId) : "";
    if (data.classId !== currentClassId) {
      const schoolClass = await SchoolClass.findById(data.classId).lean();
      if (!schoolClass) {
        return { ok: false, status: 400, message: "Invalid class" };
      }
      updates.classId = data.classId;
      updates.classLevel = schoolClass.classCode;
      changedFields.push("classLevel");
    }
  } else if (data.classLevel !== undefined && data.classLevel !== student.classLevel) {
    updates.classLevel = data.classLevel;
    changedFields.push("classLevel");
  }
  if (data.section !== undefined && data.section !== student.section) {
    updates.section = data.section;
    changedFields.push("section");
  }
  if (data.roll !== undefined && data.roll !== student.roll) {
    updates.roll = data.roll;
    changedFields.push("roll");
  }
  if (data.academicSession !== undefined && data.academicSession !== student.academicSession) {
    updates.academicSession = data.academicSession;
    changedFields.push("academicSession");
  }
  if (data.admissionDate !== undefined) {
    const admissionDate = parseDateInput(data.admissionDate);
    if (admissionDate && !datesEqual(student.admissionDate, data.admissionDate)) {
      updates.admissionDate = admissionDate;
      changedFields.push("admissionDate");
    }
  }
  if (data.isActive !== undefined && data.isActive !== student.isActive) {
    updates.isActive = data.isActive;
    changedFields.push("isActive");
  }

  if (changedFields.length === 0) {
    return { ok: true, student: toStudentSummary(student) };
  }

  try {
    const updated = await Student.findByIdAndUpdate(
      student._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return { ok: false, status: 404, message: "Student not found" };
    }

    let summary = `Updated student ${updated.name} (${updated.studentId})`;
    if (changedFields.length === 1 && changedFields[0] === "isActive") {
      summary = updated.isActive
        ? `Activated student ${updated.name} (${updated.studentId})`
        : `Deactivated student ${updated.name} (${updated.studentId})`;
    }

    await writeAuditLog({
      actor: sessionToActor(session),
      action: "student.update",
      summary,
      target: { type: "student", id: String(updated._id), label: updated.studentId },
      metadata: { changedFields, source: request ? "api" : "server-action" },
      request,
    });

    return { ok: true, student: toStudentSummary(updated) };
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as { code?: number }).code === 11000) {
      return { ok: false, status: 409, message: "Roll number already exists in this class, section, and session" };
    }
    throw error;
  }
}

export { toStudentSummary };
