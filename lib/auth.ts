import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { writeAuditLog } from "@/lib/audit-log";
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
        if (!user || !user.isActive) {
          await writeAuditLog({
            action: "auth.login_failed",
            summary: `Failed login attempt for ${parsed.data.email}`,
            target: { type: "auth", label: parsed.data.email },
            visibility: "school",
          });
          return null;
        }

        const isValid = await user.comparePassword(parsed.data.password);
        if (!isValid) {
          await writeAuditLog({
            action: "auth.login_failed",
            summary: `Failed login attempt for ${parsed.data.email}`,
            target: { type: "auth", label: parsed.data.email },
            visibility: "school",
          });
          return null;
        }

        user.lastLogin = new Date();
        await user.save();

        await writeAuditLog({
          actor: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
          },
          action: "auth.login",
          summary: `${user.name} signed in`,
          visibility: "school",
        });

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
        token.name = user.name;
        token.email = user.email;
        token.themePreference =
          user.themePreference && isUiThemePreference(user.themePreference)
            ? user.themePreference
            : "dark";
      }
      if (trigger === "update" && session) {
        const patch = session as {
          user?: { themePreference?: unknown; name?: string; email?: string };
        };
        if (isUiThemePreference(patch.user?.themePreference)) {
          token.themePreference = patch.user.themePreference;
        }
        if (typeof patch.user?.name === "string" && patch.user.name.trim()) {
          token.name = patch.user.name.trim();
        }
        if (typeof patch.user?.email === "string" && patch.user.email.trim()) {
          token.email = patch.user.email.trim().toLowerCase();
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
        if (typeof token.name === "string" && token.name) {
          session.user.name = token.name;
        }
        if (typeof token.email === "string" && token.email) {
          session.user.email = token.email;
        }
      }
      return session;
    },
  },
});
