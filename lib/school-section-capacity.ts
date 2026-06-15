import { connectDB } from "@/lib/db";
import { sectionCapacityForClass } from "@/lib/school-section-capacity.constants";
import { SchoolSettings } from "@/models/SchoolSettings";

export async function getSectionCapacityForClass(classLevel: number): Promise<number> {
  await connectDB();
  const settings = await SchoolSettings.findOne()
    .select("defaultSectionCapacity sectionCapacityByClass")
    .lean();
  return sectionCapacityForClass(classLevel, settings);
}

export {
  DEFAULT_SECTION_CAPACITY,
  MAX_SECTION_CAPACITY,
  MIN_SECTION_CAPACITY,
  emptySectionCapacityFormValues,
  normalizeSectionCapacity,
  parseSectionCapacityByClass,
  parseSectionCapacityFormData,
  sectionCapacityForClass,
  sectionCapacityFormValuesFromSettings,
} from "@/lib/school-section-capacity.constants";

export type { SectionCapacityByClass } from "@/lib/school-section-capacity.constants";
