import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { isUiThemePreference, type UiThemePreference } from "@/lib/ui-theme";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

/**
 * Auth.js reads AUTH_SECRET (preferred) or NEXTAUTH_SECRET.
 * Without a stable secret in dev, Auth.js rotates the key each boot and
 * existing session cookies fail with "no matching decryption secret".
 */
function resolveAuthSecret(): string | undefined {
  const fromEnv = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (fromEnv?.trim()) return fromEnv.trim();
  if (process.env.NODE_ENV === "production") return undefined;
  return "local-dev-only-set-AUTH_SECRET-in-env-local";
}

const authSecret = resolveAuthSecret();

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...(authSecret ? { secret: authSecret } : {}),
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        await connectDB();
        const user = await User.findOne({ email: parsed.data.email }).select("+password");
        if (!user || !user.isActive) return null;

        const isValid = await user.comparePassword(parsed.data.password);
        if (!isValid) return null;

        user.lastLogin = new Date();
        await user.save();

        const themePreference: UiThemePreference =
          user.themePreference && isUiThemePreference(user.themePreference)
            ? user.themePreference
            : "dark";

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          themePreference,
        };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user, trigger, session }) => {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.themePreference =
          user.themePreference && isUiThemePreference(user.themePreference)
            ? user.themePreference
            : "dark";
      }
      if (trigger === "update" && session) {
        const patch = session as { user?: { themePreference?: unknown } };
        if (isUiThemePreference(patch.user?.themePreference)) {
          token.themePreference = patch.user.themePreference;
        }
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "superadmin" | "admin" | "teacher";
        session.user.themePreference =
          token.themePreference && isUiThemePreference(token.themePreference) ? token.themePreference : "dark";
      }
      return session;
    },
  },
});
