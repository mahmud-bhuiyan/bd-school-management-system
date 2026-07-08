import { auth } from "@/lib/auth";
import AdminAdmitCardsPageClient from "./admit-cards-page-client";

export default async function AdminAdmitCardsPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    return null;
  }

  return <AdminAdmitCardsPageClient />;
}
