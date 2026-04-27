/** Local mobile number length (digits only, no country code). */
export const USER_PHONE_DIGITS = 11;

export const USER_PHONE_REGEX = /^\d{11}$/;

/** Empty string or exactly 11 digits. */
export function isUserPhoneOrEmpty(value: string): boolean {
  const t = value.trim();
  if (t === "") return true;
  return USER_PHONE_REGEX.test(t);
}

/** Keep digits only, max length for controlled inputs. */
export function sanitizeUserPhoneInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, USER_PHONE_DIGITS);
}
