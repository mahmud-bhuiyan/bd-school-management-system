import { connectDB } from "@/lib/db";
import { isValidClassCode } from "@/lib/class-schemas";
import { Student } from "@/models/Student";

const STUDENT_ID_REGEX = /^(\d{4})(\d{2})(\d{3})$/;

export function formatStudentId(
  academicSession: number,
  classCode: number,
  serial: number
): string {
  if (!Number.isInteger(academicSession) || academicSession < 2000 || academicSession > 2100) {
    throw new Error("Invalid academic session year");
  }
  if (!isValidClassCode(classCode)) {
    throw new Error("Invalid class code");
  }
  if (!Number.isInteger(serial) || serial < 1 || serial > 999) {
    throw new Error("Invalid serial number");
  }

  return `${academicSession}${String(classCode).padStart(2, "0")}${String(serial).padStart(3, "0")}`;
}

export function parseStudentId(studentId: string): {
  academicSession: number;
  classCode: number;
  serial: number;
} | null {
  const match = STUDENT_ID_REGEX.exec(studentId.trim());
  if (!match) return null;

  const academicSession = Number(match[1]);
  const classCode = Number(match[2]);
  const serial = Number(match[3]);

  if (!isValidClassCode(classCode) || serial < 1) return null;

  return { academicSession, classCode, serial };
}

export async function nextStudentSerial(
  academicSession: number,
  classCode: number
): Promise<number> {
  await connectDB();

  const prefix = `${academicSession}${String(classCode).padStart(2, "0")}`;
  const latest = await Student.findOne({ studentId: new RegExp(`^${prefix}`) })
    .sort({ studentId: -1 })
    .select("studentId")
    .lean();

  if (!latest?.studentId) return 1;

  const parsed = parseStudentId(latest.studentId);
  if (!parsed) return 1;

  return parsed.serial + 1;
}

export async function generateStudentId(
  academicSession: number,
  classCode: number
): Promise<string> {
  const serial = await nextStudentSerial(academicSession, classCode);
  if (serial > 999) {
    throw new Error("Serial limit reached for this class and session");
  }
  return formatStudentId(academicSession, classCode, serial);
}

/** @deprecated Use classCode — kept as alias for existing call sites during migration. */
export const formatStudentIdWithClassLevel = formatStudentId;
