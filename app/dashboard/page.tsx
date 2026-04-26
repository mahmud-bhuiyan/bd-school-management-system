import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardIndexPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "superadmin") {
    redirect("/dashboard/superadmin");
  }

  if (session.user.role === "admin") {
    redirect("/dashboard/admin");
  }

  redirect("/dashboard/teacher");
}
