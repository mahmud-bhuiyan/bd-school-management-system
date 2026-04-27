import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Legacy URL: password changes live under Account settings. */
export default async function TeacherPasswordPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "teacher") redirect("/dashboard");
  redirect("/dashboard/account");
}
