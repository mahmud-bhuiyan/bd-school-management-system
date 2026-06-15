import { connectDB } from "@/lib/db";
import {
  DEFAULT_SECTION_CAPACITY,
  normalizeSectionCapacity,
  type SectionCapacityByClass,
} from "@/lib/school-section-capacity.constants";
import { CLASS_LEVELS, classLevelLabel } from "@/lib/student-class-levels";
import { SchoolClass } from "@/models/SchoolClass";
import { SchoolSettings } from "@/models/SchoolSettings";

function legacyCapacityForClass(
  classCode: number,
  overrides?: SectionCapacityByClass | null
): number {
  if (!overrides) return DEFAULT_SECTION_CAPACITY;
  const fromOverride = normalizeSectionCapacity(overrides[String(classCode)]);
  return fromOverride ?? DEFAULT_SECTION_CAPACITY;
}

export async function bootstrapSchoolClassesIfEmpty(): Promise<void> {
  await connectDB();

  const count = await SchoolClass.countDocuments();
  if (count > 0) return;

  const settings = await SchoolSettings.findOne()
    .select("sectionCapacityByClass")
    .lean();
  const overrides = settings?.sectionCapacityByClass as SectionCapacityByClass | undefined;

  await SchoolClass.insertMany(
    CLASS_LEVELS.map((classCode) => ({
      name: classLevelLabel(classCode),
      classCode,
      sectionCapacity: legacyCapacityForClass(classCode, overrides),
      sortOrder: classCode,
      isActive: true,
    }))
  );
}
