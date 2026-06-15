import { SECTION_OPTIONS } from "@/lib/student-class-levels";
import { connectDB } from "@/lib/db";
import { getSectionCapacityByClassCode } from "@/lib/class-query";
import { Student } from "@/models/Student";

export type StudentPlacement = {
  academicSession: number;
  section: string;
  roll: number;
};

export type StudentPlacementResult =
  | { ok: true; placement: StudentPlacement }
  | { ok: false; message: string };

function currentAcademicSession(): number {
  return new Date().getFullYear();
}

export async function assignStudentPlacement(
  classCode: number
): Promise<StudentPlacementResult> {
  await connectDB();

  const academicSession = currentAcademicSession();
  const capacity = await getSectionCapacityByClassCode(classCode);

  if (capacity === null) {
    return {
      ok: false,
      message: "Selected class is not available. Choose another class or contact an administrator.",
    };
  }

  const sectionStats = await Student.aggregate<{
    _id: string;
    count: number;
    maxRoll: number;
  }>([
    {
      $match: {
        academicSession,
        classLevel: classCode,
        isActive: true,
      },
    },
    {
      $group: {
        _id: "$section",
        count: { $sum: 1 },
        maxRoll: { $max: "$roll" },
      },
    },
  ]);

  const statsBySection = new Map(
    sectionStats.map((row) => [row._id, { count: row.count, maxRoll: row.maxRoll }])
  );

  for (const { value: section } of SECTION_OPTIONS) {
    const stats = statsBySection.get(section);
    const count = stats?.count ?? 0;
    if (count >= capacity) continue;

    const maxRollDoc = await Student.findOne({ academicSession, classLevel: classCode, section })
      .sort({ roll: -1 })
      .select("roll")
      .lean();

    return {
      ok: true,
      placement: {
        academicSession,
        section,
        roll: (maxRollDoc?.roll ?? 0) + 1,
      },
    };
  }

  return {
    ok: false,
    message: `Class is full for session ${academicSession}. All sections are at capacity (${capacity} students per section). Adjust capacity in Class Management or contact an administrator.`,
  };
}
