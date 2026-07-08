"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  DashboardFormActions,
  DashboardInput,
} from "@/components/dashboard/form-fields";
import { CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE } from "@/lib/class-messages";
import { DEFAULT_SECTION_CAPACITY } from "@/lib/school-section-capacity.constants";
import type { ClassSummary } from "@/lib/class-query";

type ClassFormProps = {
  mode: "create" | "edit";
  cancelHref: string;
  listHref: string;
  schoolClass?: ClassSummary;
};

export default function ClassForm({ mode, cancelHref, listHref, schoolClass }: ClassFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(schoolClass?.isActive ?? true);
  const registeredStudentCount = schoolClass?.studentCount ?? 0;
  const hasRegisteredStudents = registeredStudentCount > 0;

  function handleActiveChange(nextActive: boolean) {
    if (!nextActive && hasRegisteredStudents) {
      toast.error(CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE);
      return;
    }

    setIsActive(nextActive);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (mode === "edit" && !schoolClass?.id) {
      toast.error("Class not found");
      return;
    }

    if (mode === "edit" && !isActive && hasRegisteredStudents) {
      toast.error(CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE);
      return;
    }

    setLoading(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload: Record<string, string | number | boolean> = {
      name: String(formData.get("name") ?? "").trim(),
      classCode: Number(formData.get("classCode")),
      sectionCapacity: Number(formData.get("sectionCapacity")),
    };

    if (mode === "edit") {
      payload.isActive = isActive;
    }

    try {
      const url = mode === "create" ? "/api/classes" : `/api/classes/${schoolClass!.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as { message?: string };
      if (!response.ok) {
        toast.error(body.message ?? "Could not save class");
        return;
      }

      toast.success(mode === "create" ? "Class added" : "Class saved");
      router.push(listHref);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Class details</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            The display name and numeric code used on student IDs and admit cards.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <DashboardInput
            name="name"
            label="Class name"
            placeholder="e.g. Play, Class 5"
            defaultValue={schoolClass?.name}
            required
          />
          <DashboardInput
            name="classCode"
            label="Class code"
            placeholder="1–99"
            inputMode="numeric"
            defaultValue={schoolClass ? String(schoolClass.classCode) : ""}
            required
          />
        </div>
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Section capacity</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            When a section reaches this limit, new students are assigned to the next section
            automatically.
          </p>
        </div>
        <div className="max-w-xs">
          <DashboardInput
            name="sectionCapacity"
            label="Max students per section"
            placeholder={String(DEFAULT_SECTION_CAPACITY)}
            inputMode="numeric"
            defaultValue={String(schoolClass?.sectionCapacity ?? DEFAULT_SECTION_CAPACITY)}
            required
          />
        </div>
      </section>

      {mode === "edit" ? (
        <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Availability</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Inactive classes stay in records but are hidden from new student registration.
              {hasRegisteredStudents
                ? ` This class has ${registeredStudentCount} registered student${registeredStudentCount === 1 ? "" : "s"}, so it cannot be deactivated yet.`
                : null}
            </p>
          </div>
          <div
            className={`rounded-xl border p-4 transition ${
              hasRegisteredStudents && isActive
                ? "opacity-90"
                : "hover:border-slate-300 dark:hover:border-slate-600"
            } ${
              isActive
                ? "border-emerald-500/40 bg-emerald-500/6 dark:border-emerald-500/30 dark:bg-emerald-500/8"
                : "border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-950/40"
            }`}
          >
            <label
              className={`flex items-start gap-4 ${
                hasRegisteredStudents && isActive ? "cursor-not-allowed" : "cursor-pointer"
              }`}
            >
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => handleActiveChange(event.target.checked)}
                disabled={hasRegisteredStudents && isActive}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:bg-slate-950"
              />
              <span className="space-y-1">
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  {isActive ? "Active" : "Inactive"}
                </span>
                <span className="block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {isActive
                    ? "Students can be registered into this class."
                    : "This class is hidden when registering new students."}
                </span>
              </span>
            </label>
          </div>
        </section>
      ) : null}

      <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
        <DashboardFormActions
          submitLabel={loading ? "Saving…" : mode === "create" ? "Add class" : "Save class"}
          cancelHref={cancelHref}
          disabled={loading}
        />
      </div>
    </form>
  );
}
