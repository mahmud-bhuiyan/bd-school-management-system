import mongoose, { Schema, Types } from "mongoose";
import type { AuditLogAction, AuditLogVisibility } from "@/lib/audit-log-actions";
import type { UserRole } from "@/lib/roles";

export interface IAuditLog extends mongoose.Document {
  actorId?: Types.ObjectId;
  actorName?: string;
  actorEmail?: string;
  actorRole?: UserRole;
  action: AuditLogAction;
  summary: string;
  targetType?: string;
  targetId?: string;
  targetLabel?: string;
  metadata?: Record<string, unknown>;
  visibility: AuditLogVisibility;
  schoolScope: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

const IMMUTABLE_MSG = "Audit logs cannot be modified or deleted";

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    actorName: { type: String, trim: true },
    actorEmail: { type: String, trim: true, lowercase: true },
    actorRole: { type: String, enum: ["superadmin", "admin", "teacher"] },
    action: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    targetType: { type: String, trim: true },
    targetId: { type: String, trim: true },
    targetLabel: { type: String, trim: true },
    metadata: { type: Schema.Types.Mixed },
    visibility: { type: String, enum: ["school", "system"], required: true, default: "school" },
    schoolScope: { type: String, required: true, default: "default", trim: true },
    ipAddress: { type: String, trim: true },
    userAgent: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "auditlogs",
  }
);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ actorId: 1, createdAt: -1 });
AuditLogSchema.index({ visibility: 1, createdAt: -1 });
AuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

for (const hook of ["deleteOne", "deleteMany", "findOneAndDelete", "findOneAndUpdate", "updateOne", "updateMany"] as const) {
  AuditLogSchema.pre(hook, function blockAuditLogMutation() {
    throw new Error(IMMUTABLE_MSG);
  });
}

export const AuditLog =
  (mongoose.models.AuditLog as mongoose.Model<IAuditLog> | undefined) ??
  mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
