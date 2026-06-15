import { buildAuditLogFilter } from "@/lib/audit-log-query";
import type { AuditLogListItem } from "@/lib/audit-log-read";
import { connectDB } from "@/lib/db";
import type { UserRole } from "@/lib/roles";
import { AuditLog } from "@/models/AuditLog";

export type StudentHistoryQueryInput = {
  role: UserRole;
  userId: string;
  studentId: string;
  page?: number;
  limit?: number;
};

export type StudentHistoryResult =
  | {
      ok: true;
      logs: AuditLogListItem[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }
  | { ok: false; status: number; message: string };

function parsePositiveInt(value: number | undefined, fallback: number, max: number): number {
  if (value === undefined || !Number.isFinite(value) || value < 1) return fallback;
  return Math.min(Math.floor(value), max);
}

export async function queryStudentAuditHistory(
  input: StudentHistoryQueryInput
): Promise<StudentHistoryResult> {
  const page = parsePositiveInt(input.page, 1, 100);
  const limit = parsePositiveInt(input.limit, 20, 50);

  await connectDB();

  const filter = {
    ...buildAuditLogFilter(input.role, input.userId),
    targetType: "student",
    targetId: input.studentId,
    action: { $in: ["student.create", "student.update"] },
  };

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ]);

  return {
    ok: true,
    logs: logs.map((log) => ({
      id: String(log._id),
      actorId: log.actorId ? String(log.actorId) : null,
      actorName: log.actorName ?? null,
      actorEmail: log.actorEmail ?? null,
      actorRole: log.actorRole ?? null,
      action: log.action,
      summary: log.summary,
      targetType: log.targetType ?? null,
      targetId: log.targetId ?? null,
      targetLabel: log.targetLabel ?? null,
      metadata: (log.metadata as Record<string, unknown> | undefined) ?? null,
      visibility: log.visibility,
      schoolScope: log.schoolScope,
      ipAddress: log.ipAddress ?? null,
      userAgent: log.userAgent ?? null,
      createdAt: log.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
