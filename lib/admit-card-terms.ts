export const ADMIT_CARD_TERMS = [
  { value: "1st-term", label: "1st Term" },
  { value: "2nd-term", label: "2nd Term" },
  { value: "mid-term", label: "Mid Term" },
  { value: "final", label: "Final" },
] as const;

export type AdmitCardTermValue = (typeof ADMIT_CARD_TERMS)[number]["value"];

export function admitCardTermLabel(value: AdmitCardTermValue): string {
  return ADMIT_CARD_TERMS.find((term) => term.value === value)?.label ?? value;
}

export function formatExamTitle(termValue: AdmitCardTermValue, session: number): string {
  return `${admitCardTermLabel(termValue)} Examination — ${session}`;
}

export function isAdmitCardTermValue(value: string): value is AdmitCardTermValue {
  return ADMIT_CARD_TERMS.some((term) => term.value === value);
}

export function parseAdmitCardTerm(value: string | null | undefined): AdmitCardTermValue | "" {
  if (!value || !isAdmitCardTermValue(value)) {
    return "";
  }
  return value;
}
