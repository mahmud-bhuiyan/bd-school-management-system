import nodemailer from "nodemailer";
import type { AuditLogActor } from "@/lib/audit-log";
import { writeAuditLog } from "@/lib/audit-log";

export type SendSchoolEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  actor?: AuditLogActor;
  metadata?: Record<string, unknown>;
};

export type SendSchoolEmailResult =
  | { ok: true; messageId?: string }
  | { ok: false; message: string };

function emailEnvConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_HOST?.trim() &&
      process.env.EMAIL_USER?.trim() &&
      process.env.EMAIL_PASS?.trim()
  );
}

export async function sendSchoolEmail(input: SendSchoolEmailInput): Promise<SendSchoolEmailResult> {
  const to = input.to.trim().toLowerCase();
  const subject = input.subject.trim();

  if (!to || !subject || !input.text.trim()) {
    await writeAuditLog({
      actor: input.actor,
      action: "email.failed",
      summary: `Failed to send email: invalid payload`,
      target: { type: "email", label: to || "unknown" },
      metadata: { ...input.metadata, reason: "invalid_payload" },
      visibility: "school",
    });
    return { ok: false, message: "Invalid email payload" };
  }

  if (!emailEnvConfigured()) {
    await writeAuditLog({
      actor: input.actor,
      action: "email.failed",
      summary: `Failed to send email to ${to}: SMTP not configured`,
      target: { type: "email", label: to },
      metadata: { ...input.metadata, subject, reason: "smtp_not_configured" },
      visibility: "school",
    });
    return { ok: false, message: "Email is not configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT ?? 587),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const from = process.env.EMAIL_FROM?.trim() || process.env.EMAIL_USER;
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text: input.text,
      html: input.html,
    });

    await writeAuditLog({
      actor: input.actor,
      action: "email.send",
      summary: `Email sent to ${to}`,
      target: { type: "email", label: to },
      metadata: { ...input.metadata, subject, messageId: info.messageId },
      visibility: "school",
    });

    return { ok: true, messageId: info.messageId };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "send_failed";
    await writeAuditLog({
      actor: input.actor,
      action: "email.failed",
      summary: `Failed to send email to ${to}`,
      target: { type: "email", label: to },
      metadata: { ...input.metadata, subject, reason },
      visibility: "school",
    });
    return { ok: false, message: "Failed to send email" };
  }
}
