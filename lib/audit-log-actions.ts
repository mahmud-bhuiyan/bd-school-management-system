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
  "student.create",
  "student.update",
  "student.delete",
  "class.create",
  "class.update",
  "admit_card.download",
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
  "student.create": "Student created",
  "student.update": "Student updated",
  "student.delete": "Student deleted",
  "class.create": "Class created",
  "class.update": "Class updated",
  "admit_card.download": "Admit card downloaded",
};

export type AuditLogVisibility = "school" | "system";
