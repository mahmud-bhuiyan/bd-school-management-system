export const NID_REGEX = /^(?:\d{10}|\d{13}|\d{17})$/;
export const NID_MAX_LENGTH = 17;
export const NID_VALIDATION_MESSAGE = "Must be 10, 13, or 17 digits";
export const NID_PLACEHOLDER = "10, 13, Or 17 Digits";
export const NID_OPTIONAL_PLACEHOLDER = "Optional — 10, 13, Or 17 Digits";

export function sanitizeNidNumber(value: string): string {
  return value.replace(/\D/g, "").slice(0, NID_MAX_LENGTH);
}

export function isValidNidNumber(value: string): boolean {
  return NID_REGEX.test(value.trim());
}
