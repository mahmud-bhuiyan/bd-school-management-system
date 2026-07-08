import { z } from "zod";
import { ADMIT_CARD_TERMS } from "@/lib/admit-card-terms";

const termValues = ADMIT_CARD_TERMS.map((term) => term.value) as [
  (typeof ADMIT_CARD_TERMS)[number]["value"],
  ...(typeof ADMIT_CARD_TERMS)[number]["value"][],
];

export const admitCardPdfQuerySchema = z.object({
  term: z.enum(termValues),
  academicSession: z.coerce.number().int().min(2000).max(2100).optional(),
});

export type AdmitCardPdfQuery = z.infer<typeof admitCardPdfQuerySchema>;

export function parseAdmitCardPdfQuery(searchParams: URLSearchParams): {
  ok: true;
  data: AdmitCardPdfQuery;
} | {
  ok: false;
  message: string;
} {
  const parsed = admitCardPdfQuerySchema.safeParse({
    term: searchParams.get("term") ?? undefined,
    academicSession: searchParams.get("academicSession") ?? undefined,
  });

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid admit card parameters";
    return { ok: false, message };
  }

  return { ok: true, data: parsed.data };
}
