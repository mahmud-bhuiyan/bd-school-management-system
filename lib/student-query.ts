import { connectDB } from "@/lib/db";
import { toStudentSummary, type StudentSummary } from "@/lib/student-mutations";
import { Student } from "@/models/Student";

export type StudentListParams = {
  search?: string;
  classLevel?: number;
  section?: string;
  academicSession?: number;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export type StudentListResult = {
  students: StudentSummary[];
  total: number;
  page: number;
  limit: number;
};

export async function listStudents(params: StudentListParams): Promise<StudentListResult> {
  await connectDB();

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 8));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (params.classLevel !== undefined) {
    filter.classLevel = params.classLevel;
  }
  if (params.section) {
    filter.section = params.section.trim().toUpperCase();
  }
  if (params.academicSession !== undefined) {
    filter.academicSession = params.academicSession;
  }
  if (params.isActive !== undefined) {
    filter.isActive = params.isActive;
  }

  const search = params.search?.trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { name: regex },
      { studentId: regex },
      { fatherName: regex },
      { motherName: regex },
    ];
  }

  const [students, total] = await Promise.all([
    Student.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Student.countDocuments(filter),
  ]);

  return {
    students: students.map((student) => toStudentSummary(student)),
    total,
    page,
    limit,
  };
}

export async function getStudentById(id: string): Promise<StudentSummary | null> {
  await connectDB();
  const student = await Student.findById(id).lean();
  if (!student) return null;
  return toStudentSummary(student);
}
