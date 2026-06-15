import { bootstrapSchoolClassesIfEmpty } from "@/lib/bootstrap-school-classes";
import { connectDB } from "@/lib/db";
import { SchoolClass } from "@/models/SchoolClass";

export type ClassSummary = {
  id: string;
  name: string;
  classCode: number;
  sectionCapacity: number;
  sortOrder: number;
  isActive: boolean;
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

export async function listClasses(params: ClassListParams = {}): Promise<ClassSummary[]> {
  await connectDB();
  await bootstrapSchoolClassesIfEmpty();

  const filter: Record<string, unknown> = {};
  if (params.activeOnly) {
    filter.isActive = true;
  }

  const classes = await SchoolClass.find(filter).sort({ sortOrder: 1, classCode: 1 }).lean();
  return classes.map(toClassSummary);
}

export async function getClassById(id: string): Promise<ClassSummary | null> {
  await connectDB();
  await bootstrapSchoolClassesIfEmpty();

  const doc = await SchoolClass.findById(id).lean();
  if (!doc) return null;
  return toClassSummary(doc);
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
