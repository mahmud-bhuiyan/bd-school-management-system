import type { DefaultSession } from "next-auth";
import type { UiThemePreference } from "@/lib/ui-theme";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "superadmin" | "admin" | "teacher";
      themePreference: UiThemePreference;
    } & DefaultSession["user"];
  }

  interface User {
    role: "superadmin" | "admin" | "teacher";
    themePreference?: UiThemePreference;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "superadmin" | "admin" | "teacher";
    themePreference?: UiThemePreference;
  }
}
