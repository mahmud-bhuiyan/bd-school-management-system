import { redirect } from "next/navigation";

/** Profile editing lives on the shared account page for all roles. */
export default function TeacherProfileRedirectPage() {
  redirect("/dashboard/account");
}
