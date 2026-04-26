import { auth } from "@/lib/auth";
import TeacherPasswordForm from "@/components/dashboard/teacher-password-form";

export default async function TeacherPasswordPage() {
  const session = await auth();
  if (!session || session.user.role !== "teacher") return null;

  return <TeacherPasswordForm userId={session.user.id} />;
}
