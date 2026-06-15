import mongoose, { Model, Schema } from "mongoose";
import { DEFAULT_SECTION_CAPACITY } from "@/lib/school-section-capacity.constants";

export interface ISchoolClass extends mongoose.Document {
  name: string;
  /** Two-digit segment in student ID (1–99). */
  classCode: number;
  sectionCapacity: number;
  sortOrder: number;
  isActive: boolean;
}

const SchoolClassSchema = new Schema<ISchoolClass>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    classCode: { type: Number, required: true, min: 1, max: 99, unique: true },
    sectionCapacity: {
      type: Number,
      required: true,
      min: 1,
      max: 999,
      default: DEFAULT_SECTION_CAPACITY,
    },
    sortOrder: { type: Number, required: true, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

SchoolClassSchema.index({ isActive: 1, sortOrder: 1 });

export const SchoolClass =
  (mongoose.models.SchoolClass as Model<ISchoolClass> | undefined) ??
  mongoose.model<ISchoolClass>("SchoolClass", SchoolClassSchema);
