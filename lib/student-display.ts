import { format } from "date-fns";

export function formatAdmissionDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, "dd MMMM yyyy");
}

export function formatAgeYearsMonths(
  birthDate: Date,
  asOf: Date = new Date()
): string {
  let years = asOf.getFullYear() - birthDate.getFullYear();
  let months = asOf.getMonth() - birthDate.getMonth();

  if (asOf.getDate() < birthDate.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const yearLabel = years === 1 ? "year" : "years";
  const monthLabel = months === 1 ? "month" : "months";

  return `(${years} ${yearLabel} ${months} ${monthLabel})`;
}
