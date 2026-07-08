import { auth } from "@/lib/auth";
import SuperadminAdmitCardsPageClient from "./admit-cards-page-client";

export default async function SuperadminAdmitCardsPage() {
  const session = await auth();
  if (!session || session.user.role !== "superadmin") {
    return null;
  }

  return <SuperadminAdmitCardsPageClient />;
}
