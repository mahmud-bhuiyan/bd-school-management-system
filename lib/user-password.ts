import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; message: string; status: number };

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<ChangePasswordResult> {
  const trimmed = newPassword.trim();
  if (trimmed.length < 6) {
    return { ok: false, message: "New password must be at least 6 characters", status: 400 };
  }

  await connectDB();
  const user = await User.findById(userId).select("+password");
  if (!user) {
    return { ok: false, message: "User not found", status: 404 };
  }

  const valid = await user.comparePassword(currentPassword);
  if (!valid) {
    return { ok: false, message: "Current password is incorrect", status: 400 };
  }

  user.password = trimmed;
  await user.save();
  return { ok: true };
}
