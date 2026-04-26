import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isUiThemePreference } from "@/lib/ui-theme";
import { User } from "@/models/User";

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { themePreference?: unknown };
  if (!isUiThemePreference(body.themePreference)) {
    return NextResponse.json({ message: "Invalid theme preference" }, { status: 400 });
  }

  await connectDB();
  await User.findByIdAndUpdate(session.user.id, { themePreference: body.themePreference });

  return NextResponse.json({ themePreference: body.themePreference });
}
