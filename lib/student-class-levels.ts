export const MIN_CLASS_LEVEL = 1;
export const MAX_CLASS_LEVEL = 12;

export const CLASS_LEVELS = Array.from(
  { length: MAX_CLASS_LEVEL - MIN_CLASS_LEVEL + 1 },
  (_, i) => MIN_CLASS_LEVEL + i
);

export function classLevelLabel(level: number): string {
  return `Class ${level}`;
}

export function isValidClassLevel(level: number): boolean {
  return Number.isInteger(level) && level >= MIN_CLASS_LEVEL && level <= MAX_CLASS_LEVEL;
}

export const CLASS_LEVEL_OPTIONS = CLASS_LEVELS.map((level) => ({
  value: String(level),
  label: classLevelLabel(level),
}));

export function classLabelFromMap(
  classCode: number,
  classes: ReadonlyArray<{ classCode: number; name: string }>
): string {
  const match = classes.find((item) => item.classCode === classCode);
  return match?.name ?? `Class ${classCode}`;
}

export const SECTION_OPTIONS = ["A", "B", "C", "D", "E"].map((section) => ({
  value: section,
  label: `Section ${section}`,
}));

export const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
] as const;

export type StudentGender = (typeof GENDER_OPTIONS)[number]["value"];

export const BLOOD_GROUP_VALUES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export type BloodGroup = (typeof BLOOD_GROUP_VALUES)[number];

export const BLOOD_GROUP_OPTIONS = BLOOD_GROUP_VALUES.map((group) => ({
  value: group,
  label: group,
}));
