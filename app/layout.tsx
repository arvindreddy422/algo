import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LayoutShell } from "@/components/LayoutShell";
import { StoreProvider } from "@/components/StoreProvider";
import { getSessionUser } from "@/lib/sessionUser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Grind75 DSA Companion",
  description: "A distraction-free spaced repetition companion for DSA preparation.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let isAdmin = false;

  try {
    const me = await getSessionUser();
    isAdmin = me?.role === "admin";
  } catch (err) {
    console.error("Layout initialization error:", err);
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`antialiased bg-gray-50 dark:bg-zinc-950 text-slate-900 dark:text-slate-50 flex h-screen overflow-hidden`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <StoreProvider isAdmin={isAdmin}>
            <LayoutShell isAdmin={isAdmin}>{children}</LayoutShell>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
