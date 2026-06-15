"use client";

import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import InputField from "@/components/dashboard/ui/input-field";
import TextareaField from "@/components/dashboard/ui/textarea-field";

type SchoolSettingsFormValues = {
  schoolName: string;
  slogan: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  publicWelcomeText: string;
  metaDescription: string;
};

type SchoolSettingsFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  initialValues: SchoolSettingsFormValues;
};

function SaveButton({ disabledByDirty }: { disabledByDirty: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabledByDirty || pending}
      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300 md:col-span-2"
    >
      {pending ? "Saving..." : "Save Settings"}
    </button>
  );
}

export default function SchoolSettingsForm({ action, initialValues }: SchoolSettingsFormProps) {
  const [values, setValues] = useState<SchoolSettingsFormValues>(initialValues);

  const isDirty = useMemo(() => {
    return (
      values.schoolName !== initialValues.schoolName ||
      values.slogan !== initialValues.slogan ||
      values.logoUrl !== initialValues.logoUrl ||
      values.primaryColor !== initialValues.primaryColor ||
      values.secondaryColor !== initialValues.secondaryColor ||
      values.contactEmail !== initialValues.contactEmail ||
      values.contactPhone !== initialValues.contactPhone ||
      values.address !== initialValues.address ||
      values.publicWelcomeText !== initialValues.publicWelcomeText ||
      values.metaDescription !== initialValues.metaDescription
    );
  }, [initialValues, values]);

  return (
    <form action={action} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2">
      <InputField
        name="schoolName"
        label="School name"
        value={values.schoolName}
        onChange={(event) => setValues((prev) => ({ ...prev, schoolName: event.target.value }))}
        placeholder="School name"
        required
      />
      <InputField
        name="slogan"
        label="Slogan"
        value={values.slogan}
        onChange={(event) => setValues((prev) => ({ ...prev, slogan: event.target.value }))}
        placeholder="Slogan"
      />
      <div className="space-y-2 md:col-span-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Logo URL</span>
        <input
          name="logoUrl"
          value={values.logoUrl}
          onChange={(event) => setValues((prev) => ({ ...prev, logoUrl: event.target.value }))}
          placeholder="Logo URL"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>
      <InputField
        name="primaryColor"
        label="Primary color"
        value={values.primaryColor}
        onChange={(event) => setValues((prev) => ({ ...prev, primaryColor: event.target.value }))}
        placeholder="Primary color"
      />
      <InputField
        name="secondaryColor"
        label="Secondary color"
        value={values.secondaryColor}
        onChange={(event) => setValues((prev) => ({ ...prev, secondaryColor: event.target.value }))}
        placeholder="Secondary color"
      />
      <InputField
        name="contactEmail"
        type="email"
        label="Contact email"
        value={values.contactEmail}
        onChange={(event) => setValues((prev) => ({ ...prev, contactEmail: event.target.value }))}
        placeholder="Contact email"
      />
      <InputField
        name="contactPhone"
        label="Contact phone"
        value={values.contactPhone}
        onChange={(event) => setValues((prev) => ({ ...prev, contactPhone: event.target.value }))}
        placeholder="Contact phone"
      />
      <TextareaField
        name="address"
        label="Address"
        value={values.address}
        onChange={(event) => setValues((prev) => ({ ...prev, address: event.target.value }))}
        placeholder="Address"
        rows={3}
        className="space-y-2 md:col-span-2"
      />
      <div className="space-y-2 md:col-span-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Public homepage</span>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Shown on the school website at <span className="font-mono">/</span>. Plain text only (no HTML).
        </p>
      </div>
      <TextareaField
        name="publicWelcomeText"
        label="Welcome / about text"
        value={values.publicWelcomeText}
        onChange={(event) => setValues((prev) => ({ ...prev, publicWelcomeText: event.target.value }))}
        placeholder="History, mission, admission notes…"
        rows={6}
        className="space-y-2 md:col-span-2"
      />
      <div className="md:col-span-2">
        <InputField
          name="metaDescription"
          label="Homepage SEO description"
          value={values.metaDescription}
          onChange={(event) => setValues((prev) => ({ ...prev, metaDescription: event.target.value }))}
          placeholder="Short summary for search engines (optional)"
        />
      </div>

      <SaveButton disabledByDirty={!isDirty} />
    </form>
  );
}
