export const AUDIT_LOG_ACTIONS = [
  "auth.login",
  "auth.logout",
  "auth.login_failed",
  "user.create",
  "user.update",
  "user.delete",
  "profile.update",
  "password.change",
  "theme.update",
  "settings.update",
  "email.send",
  "email.failed",
  "message.send",
] as const;

export type AuditLogAction = (typeof AUDIT_LOG_ACTIONS)[number];

export const AUDIT_LOG_ACTION_LABELS: Record<AuditLogAction, string> = {
  "auth.login": "Login",
  "auth.logout": "Logout",
  "auth.login_failed": "Failed login",
  "user.create": "User created",
  "user.update": "User updated",
  "user.delete": "User deleted",
  "profile.update": "Profile updated",
  "password.change": "Password changed",
  "theme.update": "Theme updated",
  "settings.update": "Settings updated",
  "email.send": "Email sent",
  "email.failed": "Email failed",
  "message.send": "Message sent",
};

export type AuditLogVisibility = "school" | "system";
