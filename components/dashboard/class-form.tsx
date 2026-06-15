"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  DashboardFormActions,
  DashboardInput,
} from "@/components/dashboard/form-fields";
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      const url = mode === "create" ? "/api/classes" : `/api/classes/${schoolClass?.id}`;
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
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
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
        placeholder="1–99 (used in student ID)"
        inputMode="numeric"
        defaultValue={schoolClass ? String(schoolClass.classCode) : ""}
        required
      />
      <DashboardInput
        name="sectionCapacity"
        label="Max students per section"
        placeholder={String(DEFAULT_SECTION_CAPACITY)}
        inputMode="numeric"
        defaultValue={String(schoolClass?.sectionCapacity ?? DEFAULT_SECTION_CAPACITY)}
        required
      />
      {mode === "edit" ? (
        <label className="flex items-center gap-2.5 text-sm text-slate-700 md:col-span-2 dark:text-slate-300">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-950"
          />
          Active (inactive classes are hidden from student registration)
        </label>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <DashboardFormActions
          submitLabel={loading ? "Saving…" : mode === "create" ? "Add class" : "Save class"}
          cancelHref={cancelHref}
          disabled={loading}
        />
      </div>
    </form>
  );
}
