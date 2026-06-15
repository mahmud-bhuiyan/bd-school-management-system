import { CLASS_LEVELS, isValidClassLevel } from "@/lib/student-class-levels";

export const DEFAULT_SECTION_CAPACITY = 40;
export const MIN_SECTION_CAPACITY = 1;
export const MAX_SECTION_CAPACITY = 999;

export type SectionCapacityByClass = Record<string, number>;

export function normalizeSectionCapacity(value: unknown): number | undefined {
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  const int = Math.floor(n);
  if (int < MIN_SECTION_CAPACITY || int > MAX_SECTION_CAPACITY) return undefined;
  return int;
}

export function parseSectionCapacityByClass(
  input: unknown
): SectionCapacityByClass {
  if (!input || typeof input !== "object") return {};

  const result: SectionCapacityByClass = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    const classLevel = Number(key);
    const capacity = normalizeSectionCapacity(value);
    if (isValidClassLevel(classLevel) && capacity !== undefined) {
      result[String(classLevel)] = capacity;
    }
  }
  return result;
}

export function sectionCapacityForClass(
  classLevel: number,
  settings?: {
    defaultSectionCapacity?: number;
    sectionCapacityByClass?: SectionCapacityByClass | Map<string, number>;
  } | null
): number {
  const fallback =
    normalizeSectionCapacity(settings?.defaultSectionCapacity) ?? DEFAULT_SECTION_CAPACITY;

  const overrides = settings?.sectionCapacityByClass;
  if (!overrides) return fallback;

  const key = String(classLevel);
  if (overrides instanceof Map) {
    const fromMap = normalizeSectionCapacity(overrides.get(key));
    return fromMap ?? fallback;
  }

  const fromRecord = normalizeSectionCapacity(overrides[key]);
  return fromRecord ?? fallback;
}

export function emptySectionCapacityFormValues(): Record<string, string> {
  return Object.fromEntries(CLASS_LEVELS.map((level) => [String(level), ""]));
}

export function sectionCapacityFormValuesFromSettings(
  sectionCapacityByClass?: SectionCapacityByClass | Map<string, number> | null
): Record<string, string> {
  const base = emptySectionCapacityFormValues();
  if (!sectionCapacityByClass) return base;

  if (sectionCapacityByClass instanceof Map) {
    for (const [key, value] of sectionCapacityByClass.entries()) {
      base[key] = String(value);
    }
    return base;
  }

  for (const [key, value] of Object.entries(sectionCapacityByClass)) {
    base[key] = String(value);
  }
  return base;
}

export function parseSectionCapacityFormData(formData: FormData): SectionCapacityByClass {
  const result: SectionCapacityByClass = {};
  for (const level of CLASS_LEVELS) {
    const raw = String(formData.get(`sectionCapacity_class_${level}`) ?? "").trim();
    if (!raw) continue;
    const capacity = normalizeSectionCapacity(raw);
    if (capacity !== undefined) {
      result[String(level)] = capacity;
    }
  }
  return result;
}
