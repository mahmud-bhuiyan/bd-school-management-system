import mongoose, { Model, Schema, Types } from "mongoose";
import { isValidNidNumber, NID_VALIDATION_MESSAGE } from "@/lib/nid-number";
import type { StudentGender } from "@/lib/student-class-levels";

export interface IStudent extends mongoose.Document {
  studentId: string;
  name: string;
  nameBn?: string;
  dateOfBirth: Date;
  gender: StudentGender;
  bloodGroup?: string;
  birthRegistrationNumber: string;
  fatherName: string;
  motherName: string;
  fatherNid?: string;
  motherNid?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  phone: string;
  emergencyContactPhone: string;
  presentAddress: string;
  permanentAddress: string;
  classId?: Types.ObjectId;
  classLevel: number;
  section: string;
  roll: number;
  academicSession: number;
  admissionDate: Date;
  isActive: boolean;
  createdBy?: Types.ObjectId;
}

/** Paths added after initial Student release — must be patched onto hot-reloaded models. */
const STUDENT_PATCH_PATHS = {
  phone: { type: String, required: true, maxlength: 11, minlength: 11 },
  emergencyContactPhone: { type: String, required: true, maxlength: 11, minlength: 11 },
  presentAddress: { type: String, required: true, trim: true },
  permanentAddress: { type: String, required: true, trim: true },
  fatherOccupation: { type: String, trim: true },
  motherOccupation: { type: String, trim: true },
  birthRegistrationNumber: {
    type: String,
    required: true,
    trim: true,
    maxlength: 17,
    validate: {
      validator: (value: string) => isValidNidNumber(value),
      message: `Birth registration number ${NID_VALIDATION_MESSAGE.toLowerCase()}`,
    },
  },
  fatherNid: {
    type: String,
    trim: true,
    validate: {
      validator: (value: string) => !value || isValidNidNumber(value),
      message: `Father's NID ${NID_VALIDATION_MESSAGE.toLowerCase()}`,
    },
  },
  motherNid: {
    type: String,
    trim: true,
    validate: {
      validator: (value: string) => !value || isValidNidNumber(value),
      message: `Mother's NID ${NID_VALIDATION_MESSAGE.toLowerCase()}`,
    },
  },
  classId: { type: Schema.Types.ObjectId, ref: "SchoolClass" },
} as const;

const StudentSchema = new Schema<IStudent>(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },
    bloodGroup: { type: String, trim: true },
    fatherName: { type: String, required: true, trim: true },
    motherName: { type: String, required: true, trim: true },
    ...STUDENT_PATCH_PATHS,
    classLevel: { type: Number, required: true, min: 1, max: 99 },
    section: { type: String, required: true, trim: true, uppercase: true },
    roll: { type: Number, required: true, min: 1, max: 999 },
    academicSession: { type: Number, required: true, min: 2000, max: 2100 },
    admissionDate: { type: Date, required: true, default: Date.now },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

StudentSchema.index(
  { academicSession: 1, classLevel: 1, section: 1, roll: 1 },
  { unique: true }
);
StudentSchema.index({ classLevel: 1, section: 1, isActive: 1 });
StudentSchema.index({ name: "text", studentId: "text", fatherName: "text" });

function registerStudentModel(): Model<IStudent> {
  const modelName = "Student";
  const existing = mongoose.models[modelName] as Model<IStudent> | undefined;

  if (existing) {
    const missingPath = Object.keys(STUDENT_PATCH_PATHS).some(
      (pathName) => !existing.schema.path(pathName)
    );

    if (missingPath) {
      delete mongoose.models[modelName];
    } else {
      return existing;
    }
  }

  return mongoose.model<IStudent>(modelName, StudentSchema);
}

export const Student = registerStudentModel();
