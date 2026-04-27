import bcrypt from "bcryptjs";
import mongoose, { Model, Schema, Types } from "mongoose";
import { ROLES, type UserRole } from "@/lib/constants";
import type { UiThemePreference } from "@/lib/ui-theme";

export interface IUser extends mongoose.Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  /** Local mobile: exactly 11 digits when set. */
  phone?: string;
  address?: string;
  isActive: boolean;
  createdBy?: Types.ObjectId;
  lastLogin?: Date;
  themePreference?: UiThemePreference;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

interface IUserModel extends Model<IUser> {
  ensureSuperAdmin(): Promise<void>;
}

const UserSchema = new Schema<IUser, IUserModel>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ROLES,
      required: true,
      default: "teacher",
    },
    avatar: { type: String },
    phone: { type: String, maxlength: 11 },
    address: { type: String },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    lastLogin: { type: Date },
    themePreference: {
      type: String,
      enum: ["light", "dark"],
      default: "dark",
    },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = async function comparePassword(candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User =
  (mongoose.models.User as IUserModel | undefined) ??
  mongoose.model<IUser, IUserModel>("User", UserSchema);
