"use client";

import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import StudentUpdateHistoryModal from "@/components/dashboard/student-update-history-modal";
import {
  DashboardFormActions,
  DashboardDatePicker,
  DashboardInput,
  DashboardSelect,
  DashboardTextarea,
} from "@/components/dashboard/form-fields";
import {
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
  SECTION_OPTIONS,
} from "@/lib/student-class-levels";
import type { ClassSummary } from "@/lib/class-query";
import type { StudentSummary } from "@/lib/student-mutations";
import { formatAdmissionDate } from "@/lib/student-display";
import {
  isValidNidNumber,
  NID_MAX_LENGTH,
  NID_OPTIONAL_PLACEHOLDER,
  NID_PLACEHOLDER,
  NID_VALIDATION_MESSAGE,
  sanitizeNidNumber,
} from "@/lib/nid-number";
import { sanitizeUserPhoneInput } from "@/lib/user-phone";

type StudentFormProps = {
  mode: "create" | "edit";
  cancelHref: string;
  listHref: string;
  defaultAcademicSession?: number;
  classes: ClassSummary[];
  student?: StudentSummary;
};

function toDateInputValue(value?: string) {
  if (!value) return "";
  return value.slice(0, 10);
}

function resolveDefaultClassId(student: StudentSummary | undefined, classes: ClassSummary[]) {
  if (classes.length === 0) return "";
  if (student?.classId && classes.some((item) => item.id === student.classId)) {
    return student.classId;
  }
  const byCode = classes.find((item) => item.classCode === student?.classLevel);
  return byCode?.id ?? classes[0]?.id ?? "";
}

function classSelectOptions(classes: ClassSummary[]) {
  return classes.map((item) => ({
    value: item.id,
    label: item.name,
  }));
}

export default function StudentForm({
  mode,
  cancelHref,
  listHref,
  defaultAcademicSession = new Date().getFullYear(),
  classes,
  student,
}: StudentFormProps) {
  const activeClasses = classes.filter((item) => item.isActive);
  const formClasses = mode === "create" ? activeClasses : classes;
  const defaultClassId = resolveDefaultClassId(student, formClasses);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState(student?.phone ?? "");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    student?.emergencyContactPhone ?? ""
  );
  const [birthRegistrationNumber, setBirthRegistrationNumber] = useState(
    student?.birthRegistrationNumber ?? ""
  );
  const [fatherNid, setFatherNid] = useState(student?.fatherNid ?? "");
  const [motherNid, setMotherNid] = useState(student?.motherNid ?? "");
  const [presentAddress, setPresentAddress] = useState(student?.presentAddress ?? "");
  const [permanentAddress, setPermanentAddress] = useState(student?.permanentAddress ?? "");
  const [sameAsPresent, setSameAsPresent] = useState(
    Boolean(student?.presentAddress) &&
      student?.presentAddress === student?.permanentAddress
  );
  const [historyOpen, setHistoryOpen] = useState(false);

  function handlePresentAddressChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const value = event.target.value;
    setPresentAddress(value);
    if (sameAsPresent) {
      setPermanentAddress(value);
    }
  }

  function handleSameAsPresentChange(checked: boolean) {
    setSameAsPresent(checked);
    if (checked) {
      setPermanentAddress(presentAddress);
    }
  }

  function buildPayload(form: HTMLFormElement) {
    const formData = new FormData(form);
    const nextPermanentAddress = (sameAsPresent ? presentAddress : permanentAddress).trim();

    const payload: Record<string, string | number> = {
      name: String(formData.get("name") ?? "").trim(),
      nameBn: String(formData.get("nameBn") ?? "").trim(),
      dateOfBirth: String(formData.get("dateOfBirth") ?? "").trim(),
      gender: String(formData.get("gender") ?? "male"),
      bloodGroup: String(formData.get("bloodGroup") ?? "").trim(),
      birthRegistrationNumber: birthRegistrationNumber.trim(),
      fatherName: String(formData.get("fatherName") ?? "").trim(),
      motherName: String(formData.get("motherName") ?? "").trim(),
      fatherNid: fatherNid.trim(),
      motherNid: motherNid.trim(),
      fatherOccupation: String(formData.get("fatherOccupation") ?? "").trim(),
      motherOccupation: String(formData.get("motherOccupation") ?? "").trim(),
      phone: phone.trim(),
      emergencyContactPhone: emergencyContactPhone.trim(),
      presentAddress: presentAddress.trim(),
      permanentAddress: nextPermanentAddress,
      classId: String(formData.get("classId") ?? ""),
    };

    if (mode === "edit") {
      payload.section = String(formData.get("section") ?? "");
      payload.roll = Number(formData.get("roll"));
      payload.academicSession = Number(formData.get("academicSession"));
    }

    return payload;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const form = event.currentTarget;
    const payload = buildPayload(form);

    if (!String(payload.dateOfBirth ?? "").trim()) {
      toast.error("Date of birth is required");
      setLoading(false);
      return;
    }

    if (!isValidNidNumber(String(payload.birthRegistrationNumber ?? ""))) {
      toast.error(`Birth registration number ${NID_VALIDATION_MESSAGE.toLowerCase()}`);
      setLoading(false);
      return;
    }

    if (fatherNid.trim() && !isValidNidNumber(fatherNid)) {
      toast.error(`Father's NID ${NID_VALIDATION_MESSAGE.toLowerCase()}`);
      setLoading(false);
      return;
    }

    if (motherNid.trim() && !isValidNidNumber(motherNid)) {
      toast.error(`Mother's NID ${NID_VALIDATION_MESSAGE.toLowerCase()}`);
      setLoading(false);
      return;
    }

    try {
      const url = mode === "create" ? "/api/students" : `/api/students/${student?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as {
        message?: string;
        student?: StudentSummary;
      };

      if (!response.ok) {
        toast.error(body.message ?? "Could not save student");
        return;
      }

      if (mode === "create" && body.student?.studentId) {
        toast.success(
          `Student registered — ID: ${body.student.studentId} (${body.student.section}, roll ${body.student.roll})`
        );
      } else {
        toast.success("Student saved");
      }

      router.push(listHref);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {mode === "edit" && student ? (
        <StudentUpdateHistoryModal
          open={historyOpen}
          studentId={student.id}
          studentName={student.name}
          onClose={() => setHistoryOpen(false)}
        />
      ) : null}

      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      {mode === "create" ? (
        <div className="md:col-span-2">
          <DashboardSelect
            name="classId"
            label="Class"
            options={classSelectOptions(formClasses)}
            defaultValue={defaultClassId}
            required
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Section, roll number, and academic session are assigned automatically based on the
            class capacity set in Class Management.
          </p>
        </div>
      ) : null}

      {mode === "edit" && student ? (
        <>
          <div className="flex flex-col gap-4 md:col-span-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid flex-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <DashboardInput
                name="studentIdDisplay"
                label="Student ID"
                defaultValue={student.studentId}
                disabled
              />
              <DashboardInput
                name="admissionDateDisplay"
                label="Date Of Admission"
                defaultValue={formatAdmissionDate(student.admissionDate)}
                disabled
              />
              <DashboardInput
                name="academicSession"
                label="Academic Session"
                placeholder="e.g. 2026"
                inputMode="numeric"
                defaultValue={String(student.academicSession ?? defaultAcademicSession)}
                required
              />
            </div>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Update history
            </button>
          </div>

          <div className="grid gap-4 md:col-span-2 md:grid-cols-3">
            <DashboardSelect
              name="classId"
              label="Class"
              options={classSelectOptions(formClasses)}
              defaultValue={defaultClassId}
              required
            />
            <DashboardSelect
              name="section"
              label="Section"
              options={SECTION_OPTIONS}
              defaultValue={student.section ?? "A"}
              required
            />
            <DashboardInput
              name="roll"
              label="Roll Number"
              placeholder="Roll In Class-Section"
              inputMode="numeric"
              defaultValue={String(student.roll)}
              required
            />
          </div>
        </>
      ) : null}

      <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
        <DashboardInput
          name="name"
          label="Full Name"
          placeholder="Student Full Name"
          defaultValue={student?.name}
          required
        />
        <DashboardInput
          name="nameBn"
          label="Name (Bengali)"
          placeholder="Optional"
          defaultValue={student?.nameBn ?? ""}
        />
      </div>

      <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
        <DashboardDatePicker
          name="dateOfBirth"
          label="Date Of Birth"
          defaultValue={toDateInputValue(student?.dateOfBirth)}
          placeholder="Select Date Of Birth"
          maxDate={new Date()}
          minDate={new Date(new Date().getFullYear() - 25, 0, 1)}
          showAge
          required
        />
        <DashboardInput
          name="birthRegistrationNumber"
          label="Birth Registration Number"
          placeholder={NID_PLACEHOLDER}
          inputMode="numeric"
          maxLength={NID_MAX_LENGTH}
          value={birthRegistrationNumber}
          onChange={(event) =>
            setBirthRegistrationNumber(sanitizeNidNumber(event.target.value))
          }
          required
        />
      </div>

      <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
        <DashboardSelect
          name="gender"
          label="Gender"
          options={GENDER_OPTIONS.map((g) => ({ label: g.label, value: g.value }))}
          defaultValue={student?.gender ?? "male"}
          required
        />
        <DashboardSelect
          name="bloodGroup"
          label="Blood Group"
          options={[{ value: "", label: "Select A Blood Group" }, ...BLOOD_GROUP_OPTIONS]}
          defaultValue={student?.bloodGroup ?? ""}
        />
      </div>

      <DashboardInput
        name="fatherName"
        label="Father's Name"
        placeholder="Father's Name"
        defaultValue={student?.fatherName}
        required
      />
      <DashboardInput
        name="motherName"
        label="Mother's Name"
        placeholder="Mother's Name"
        defaultValue={student?.motherName}
        required
      />
      <DashboardInput
        name="fatherNid"
        label="Father's NID"
        placeholder={NID_OPTIONAL_PLACEHOLDER}
        inputMode="numeric"
        maxLength={NID_MAX_LENGTH}
        value={fatherNid}
        onChange={(event) => setFatherNid(sanitizeNidNumber(event.target.value))}
      />
      <DashboardInput
        name="motherNid"
        label="Mother's NID"
        placeholder={NID_OPTIONAL_PLACEHOLDER}
        inputMode="numeric"
        maxLength={NID_MAX_LENGTH}
        value={motherNid}
        onChange={(event) => setMotherNid(sanitizeNidNumber(event.target.value))}
      />
      <DashboardInput
        name="fatherOccupation"
        label="Father's Occupation"
        placeholder="Optional"
        defaultValue={student?.fatherOccupation ?? ""}
      />
      <DashboardInput
        name="motherOccupation"
        label="Mother's Occupation"
        placeholder="Optional"
        defaultValue={student?.motherOccupation ?? ""}
      />
      <DashboardInput
        name="phone"
        label="Guardian Phone"
        placeholder="11 Digit Mobile"
        inputMode="numeric"
        maxLength={11}
        value={phone}
        onChange={(event) => setPhone(sanitizeUserPhoneInput(event.target.value))}
        required
      />
      <DashboardInput
        name="emergencyContactPhone"
        label="Emergency Contact Number"
        placeholder="11 Digit Mobile"
        inputMode="numeric"
        maxLength={11}
        value={emergencyContactPhone}
        onChange={(event) =>
          setEmergencyContactPhone(sanitizeUserPhoneInput(event.target.value))
        }
        required
      />
      <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
        <div className="space-y-3">
          <DashboardTextarea
            name="presentAddressInput"
            label="Present Address"
            placeholder="Current Residential Address"
            value={presentAddress}
            onChange={handlePresentAddressChange}
            required
          />
          <div className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={sameAsPresent}
              onChange={(event) => handleSameAsPresentChange(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-slate-900 focus:ring-slate-500 dark:border-slate-600 dark:bg-slate-950"
            />
            <span>Permanent Address Same As Present Address</span>
          </div>
        </div>
        <DashboardTextarea
          name="permanentAddressInput"
          label="Permanent Address"
          placeholder="Permanent Residential Address"
          value={sameAsPresent ? presentAddress : permanentAddress}
          onChange={(event) => setPermanentAddress(event.target.value)}
          required
          disabled={sameAsPresent}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <DashboardFormActions
          submitLabel={loading ? "Saving…" : mode === "create" ? "Register student" : "Save student"}
          cancelHref={cancelHref}
          disabled={loading}
        />
      </div>
    </form>
    </>
  );
}
