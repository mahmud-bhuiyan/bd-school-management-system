import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function TeacherSectionLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  if (session.user.role !== "teacher") {
    if (session.user.role === "superadmin") {
      redirect("/dashboard/superadmin");
    }
    if (session.user.role === "admin") {
      redirect("/dashboard/admin");
    }
    redirect("/dashboard");
  }

  return children;
}
