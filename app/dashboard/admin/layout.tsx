import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function AdminSectionLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  if (session.user.role !== "admin") {
    if (session.user.role === "superadmin") {
      redirect("/dashboard/superadmin");
    }
    redirect("/dashboard/teacher");
  }

  return children;
}
