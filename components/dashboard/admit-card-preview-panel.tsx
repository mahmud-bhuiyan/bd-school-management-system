"use client";

import Link from "next/link";
import { useState } from "react";
import { admitCardTermLabel, formatExamTitle } from "@/lib/admit-card-terms";
import type { AdmitCardTermValue } from "@/lib/admit-card-terms";
import { buildAdmitCardFilename, buildAdmitCardPdfUrl, buildAdmitCardsListHref } from "@/lib/admit-card-url";

type AdmitCardPreviewPanelProps = {
  basePath: string;
  studentId: string;
  studentDisplayId: string;
  studentName: string;
  term: AdmitCardTermValue;
  academicSession: number;
  academicSessionOverride?: string;
};

export default function AdmitCardPreviewPanel({
  basePath,
  studentId,
  studentDisplayId,
  studentName,
  term,
  academicSession,
  academicSessionOverride,
}: AdmitCardPreviewPanelProps) {
  const [loading, setLoading] = useState(true);
  const sessionOverride = academicSessionOverride?.trim();
  const session = sessionOverride ? Number(sessionOverride) : academicSession;
  const previewUrl = buildAdmitCardPdfUrl({
    studentId,
    term,
    academicSession: sessionOverride,
  });
  const downloadUrl = buildAdmitCardPdfUrl({
    studentId,
    term,
    academicSession: sessionOverride,
    download: true,
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href={buildAdmitCardsListHref(basePath, term)}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          >
            ← Back to admit cards
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">Admit card preview</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {studentName} · {studentDisplayId} · {formatExamTitle(term, session)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Term: {admitCardTermLabel(term)}
          </p>
        </div>
        <a
          href={downloadUrl}
          download={buildAdmitCardFilename(studentDisplayId, term)}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
        >
          Download PDF
        </a>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
        {loading ? (
          <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 dark:bg-slate-950/40">
            <p className="text-sm text-slate-600 dark:text-slate-400">Loading preview…</p>
          </div>
        ) : null}
        <iframe
          title={`Admit card preview for ${studentName}`}
          src={previewUrl}
          onLoad={() => setLoading(false)}
          className={`min-h-[70vh] w-full border-0 bg-white ${loading ? "hidden" : "block"}`}
        />
      </div>
    </section>
  );
}
