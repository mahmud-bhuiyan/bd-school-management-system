/** Base URL for canonical links and Open Graph (set NEXTAUTH_URL in env). */
export function getSiteUrl(): string {
  const raw = process.env.NEXTAUTH_URL ?? process.env.VERCEL_URL;
  if (!raw) return "http://localhost:3000";
  if (raw.startsWith("http")) return raw.replace(/\/$/, "");
  return `https://${raw}`.replace(/\/$/, "");
}
