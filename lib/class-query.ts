import mongoose from "mongoose";
import { bootstrapSchoolClassesIfEmpty } from "@/lib/bootstrap-school-classes";
import { connectDB } from "@/lib/db";
import { SchoolClass } from "@/models/SchoolClass";
import { Student } from "@/models/Student";

export type ClassSummary = {
  id: string;
  name: string;
  classCode: number;
  sectionCapacity: number;
  sortOrder: number;
  isActive: boolean;
  studentCount?: number;
};

export type ClassListParams = {
  activeOnly?: boolean;
};

function toClassSummary(doc: {
  _id: unknown;
  name: string;
  classCode: number;
  sectionCapacity: number;
  sortOrder: number;
  isActive: boolean;
}): ClassSummary {
  return {
    id: String(doc._id),
    name: doc.name,
    classCode: doc.classCode,
    sectionCapacity: doc.sectionCapacity,
    sortOrder: doc.sortOrder,
    isActive: doc.isActive,
  };
}

async function attachStudentCounts(classes: ClassSummary[]): Promise<ClassSummary[]> {
  if (classes.length === 0) {
    return classes;
  }

  await connectDB();

  const classIds = classes.map((schoolClass) => new mongoose.Types.ObjectId(schoolClass.id));
  const [countsByClassId, countsByClassLevel] = await Promise.all([
    Student.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { classId: { $in: classIds } } },
      { $group: { _id: "$classId", count: { $sum: 1 } } },
    ]),
    Student.aggregate<{ _id: number; count: number }>([
      {
        $match: {
          $or: [{ classId: null }, { classId: { $exists: false } }],
        },
      },
      { $group: { _id: "$classLevel", count: { $sum: 1 } } },
    ]),
  ]);

  const countById = new Map(countsByClassId.map((row) => [String(row._id), row.count]));
  const countByLevel = new Map(countsByClassLevel.map((row) => [row._id, row.count]));

  return classes.map((schoolClass) => ({
    ...schoolClass,
    studentCount:
      (countById.get(schoolClass.id) ?? 0) + (countByLevel.get(schoolClass.classCode) ?? 0),
  }));
}

export async function countStudentsForClass(classId: string, classCode: number): Promise<number> {
  await connectDB();

  const objectId = new mongoose.Types.ObjectId(classId);
  return Student.countDocuments({
    $or: [
      { classId: objectId },
      {
        $and: [
          { $or: [{ classId: null }, { classId: { $exists: false } }] },
          { classLevel: classCode },
        ],
      },
    ],
  });
}

export async function listClasses(params: ClassListParams = {}): Promise<ClassSummary[]> {
  await connectDB();
  await bootstrapSchoolClassesIfEmpty();

  const filter: Record<string, unknown> = {};
  if (params.activeOnly) {
    filter.isActive = true;
  }

  const classes = await SchoolClass.find(filter).sort({ sortOrder: 1, classCode: 1 }).lean();
  return attachStudentCounts(classes.map(toClassSummary));
}

export async function getClassById(id: string): Promise<ClassSummary | null> {
  await connectDB();
  await bootstrapSchoolClassesIfEmpty();

  const doc = await SchoolClass.findById(id).lean();
  if (!doc) return null;

  const [schoolClass] = await attachStudentCounts([toClassSummary(doc)]);
  return schoolClass ?? null;
}

export async function getClassByCode(classCode: number): Promise<ClassSummary | null> {
  await connectDB();
  await bootstrapSchoolClassesIfEmpty();

  const doc = await SchoolClass.findOne({ classCode, isActive: true }).lean();
  if (!doc) return null;
  return toClassSummary(doc);
}

export async function getSectionCapacityByClassCode(classCode: number): Promise<number | null> {
  await connectDB();
  await bootstrapSchoolClassesIfEmpty();

  const doc = await SchoolClass.findOne({ classCode, isActive: true })
    .select("sectionCapacity")
    .lean();
  return doc?.sectionCapacity ?? null;
}

export { toClassSummary };
