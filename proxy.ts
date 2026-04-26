import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const roleHome: Record<string, string> = {
  superadmin: "/dashboard/superadmin",
  admin: "/dashboard/admin",
  teacher: "/dashboard/teacher",
};

export default auth((request) => {
  const { nextUrl } = request;
  const isDashboardRoute = nextUrl.pathname.startsWith("/dashboard");
  const isLoginRoute = nextUrl.pathname === "/login";
  const session = request.auth;

  if (isDashboardRoute && !session) {
    return NextResponse.redirect(new URL("/login", nextUrl.origin));
  }

  if (isLoginRoute && session?.user?.role) {
    const redirectTo = roleHome[session.user.role] ?? "/dashboard";
    return NextResponse.redirect(new URL(redirectTo, nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
