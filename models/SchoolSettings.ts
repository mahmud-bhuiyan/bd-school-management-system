import mongoose, { Schema } from "mongoose";

export interface ISchoolSettings extends mongoose.Document {
  schoolName: string;
  slogan?: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  /** Plain text shown on the public school homepage (safe for visitors). */
  publicWelcomeText?: string;
  /** Optional SEO description for the public homepage; falls back to slogan if empty. */
  metaDescription?: string;
}

const SchoolSettingsSchema = new Schema<ISchoolSettings>(
  {
    schoolName: { type: String, required: true, trim: true, default: "BD School" },
    slogan: { type: String, trim: true, default: "" },
    logoUrl: { type: String, trim: true, default: "" },
    primaryColor: { type: String, trim: true, default: "#0f172a" },
    secondaryColor: { type: String, trim: true, default: "#334155" },
    contactEmail: { type: String, trim: true, default: "" },
    contactPhone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    publicWelcomeText: { type: String, trim: true, default: "" },
    metaDescription: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const SchoolSettings =
  (mongoose.models.SchoolSettings as mongoose.Model<ISchoolSettings> | undefined) ??
  mongoose.model<ISchoolSettings>("SchoolSettings", SchoolSettingsSchema);
