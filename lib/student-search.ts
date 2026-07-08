export const STUDENT_SEARCH_PLACEHOLDER =
  "Search name, ID, session, parent";

export function normalizeStudentSearchInput(value: string): string {
  return value.trim();
}
