import { z } from "zod";
import {
  DEFAULT_SECTION_CAPACITY,
  MAX_SECTION_CAPACITY,
  MIN_SECTION_CAPACITY,
} from "@/lib/school-section-capacity.constants";

export const MIN_CLASS_CODE = 1;
export const MAX_CLASS_CODE = 99;

export function isValidClassCode(code: number): boolean {
  return Number.isInteger(code) && code >= MIN_CLASS_CODE && code <= MAX_CLASS_CODE;
}

const classCodeSchema = z.coerce
  .number()
  .int()
  .min(MIN_CLASS_CODE, "Class code must be between 1 and 99")
  .max(MAX_CLASS_CODE, "Class code must be between 1 and 99");

const sectionCapacitySchema = z.coerce
  .number()
  .int()
  .min(MIN_SECTION_CAPACITY)
  .max(MAX_SECTION_CAPACITY)
  .default(DEFAULT_SECTION_CAPACITY);

export const createClassSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  classCode: classCodeSchema,
  sectionCapacity: sectionCapacitySchema,
  sortOrder: z.coerce.number().int().min(0).optional(),
});

export const updateClassSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    classCode: classCodeSchema,
    sectionCapacity: sectionCapacitySchema,
    sortOrder: z.coerce.number().int().min(0),
    isActive: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "No fields to update",
  });

export type CreateClassInput = z.infer<typeof createClassSchema>;
export type UpdateClassInput = z.infer<typeof updateClassSchema>;
