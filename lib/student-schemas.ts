import { z } from "zod";
import {
  BLOOD_GROUP_VALUES,
  GENDER_OPTIONS,
  SECTION_OPTIONS,
  type StudentGender,
} from "@/lib/student-class-levels";
import { MAX_CLASS_CODE, MIN_CLASS_CODE } from "@/lib/class-schemas";
import { isValidNidNumber, NID_VALIDATION_MESSAGE } from "@/lib/nid-number";
import { USER_PHONE_DIGITS, USER_PHONE_REGEX } from "@/lib/user-phone";

const genderSchema = z.enum(
  GENDER_OPTIONS.map((g) => g.value) as [StudentGender, ...StudentGender[]]
);

const sectionValues = SECTION_OPTIONS.map((s) => s.value);

function normalizeSection(value: string): string {
  return value.trim().toUpperCase();
}

export function parseDateInput(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v === "" ? undefined : v));

const optionalNidSchema = z.preprocess(
  (val) => String(val ?? "").trim(),
  z
    .string()
    .optional()
    .transform((v) => (v === "" ? undefined : v))
    .refine(
      (v) => v === undefined || isValidNidNumber(v),
      `NID ${NID_VALIDATION_MESSAGE.toLowerCase()}`
    )
);

const birthRegistrationNumberSchema = z.preprocess(
  (val) => String(val ?? "").trim(),
  z
    .string()
    .min(1, "Birth registration number is required")
    .refine(
      isValidNidNumber,
      `Birth registration number ${NID_VALIDATION_MESSAGE.toLowerCase()}`
    )
);

const dateOfBirthSchema = z.preprocess(
  (val) => String(val ?? "").trim(),
  z
    .string()
    .min(1, "Date of birth is required")
    .refine((value) => parseDateInput(value) !== undefined, "Invalid date of birth")
);

const studentProfileFields = {
  name: z.string().trim().min(1, "Name is required").max(120),
  nameBn: optionalText(120),
  dateOfBirth: dateOfBirthSchema,
  gender: genderSchema,
  bloodGroup: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v === "" ? undefined : v))
    .refine((v) => v === undefined || BLOOD_GROUP_VALUES.includes(v as (typeof BLOOD_GROUP_VALUES)[number]), {
      message: "Invalid blood group",
    }),
  birthRegistrationNumber: birthRegistrationNumberSchema,
  fatherName: z.string().trim().min(1, "Father's name is required").max(120),
  motherName: z.string().trim().min(1, "Mother's name is required").max(120),
  fatherNid: optionalNidSchema,
  motherNid: optionalNidSchema,
  fatherOccupation: optionalText(120),
  motherOccupation: optionalText(120),
  phone: z.preprocess(
    (val) => String(val ?? "").trim(),
    z.string().regex(USER_PHONE_REGEX, `Guardian phone must be exactly ${USER_PHONE_DIGITS} digits`)
  ),
  emergencyContactPhone: z.preprocess(
    (val) => String(val ?? "").trim(),
    z
      .string()
      .regex(USER_PHONE_REGEX, `Emergency contact must be exactly ${USER_PHONE_DIGITS} digits`)
  ),
  presentAddress: z.string().trim().min(1, "Present address is required").max(500),
  permanentAddress: z.string().trim().min(1, "Permanent address is required").max(500),
  admissionDate: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
};

const classPlacementFields = {
  classId: z.string().trim().min(1, "Class is required"),
  section: z
    .string()
    .trim()
    .transform(normalizeSection)
    .refine((v) => sectionValues.includes(v), "Invalid section"),
  roll: z.coerce.number().int().min(1).max(999),
  academicSession: z.coerce
    .number()
    .int()
    .min(2000)
    .max(2100),
  classLevel: z.coerce.number().int().min(MIN_CLASS_CODE).max(MAX_CLASS_CODE).optional(),
};

/** Registration: class only — section, roll, and session are assigned server-side. */
export const createStudentSchema = z.object({
  ...studentProfileFields,
  classId: z.string().trim().min(1, "Class is required"),
});

export const updateStudentSchema = z
  .object({
    ...studentProfileFields,
    ...classPlacementFields,
    isActive: z.boolean().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "No fields to update",
  });

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
