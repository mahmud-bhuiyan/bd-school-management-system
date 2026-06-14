import { NextResponse } from "next/server";
import { queryAuditLogs } from "@/lib/audit-log-read";
import { auth } from "@/lib/auth";

function parsePositiveInt(value: string | null, fallback: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(Math.floor(n), max);
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const result = await queryAuditLogs({
    role: session.user.role,
    userId: session.user.id,
    page: parsePositiveInt(searchParams.get("page"), 1, 10_000),
    limit: parsePositiveInt(searchParams.get("limit"), 25, 100),
    action: searchParams.get("action") ?? undefined,
    actorId: searchParams.get("actorId") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    visibility: searchParams.get("visibility") ?? undefined,
  });

  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({
    logs: result.logs,
    pagination: result.pagination,
  });
}
