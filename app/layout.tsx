import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthSessionProvider } from "@/components/providers/auth-session-provider";
import { AppHtmlTheme } from "@/components/providers/app-chrome";
import { AppToaster } from "@/components/providers/app-toaster";
import { PUBLIC_THEME_BOOT_SCRIPT } from "@/lib/theme-boot-script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BD School Management",
  description: "School administration and public website.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: PUBLIC_THEME_BOOT_SCRIPT }} />
        <AuthSessionProvider>
          <AppHtmlTheme />
          <AppToaster />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
