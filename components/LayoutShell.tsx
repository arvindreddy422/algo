"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";

export function LayoutShell({
  children,
  isAdmin,
}: {
  children: React.ReactNode;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const isBarePage = pathname === "/login" || pathname === "/change-password";
  const isFill = pathname.startsWith("/whiteboard") || pathname.startsWith("/notes") || pathname.startsWith("/pdfs");
  const isFullWidth = false;
  const isWide =
    pathname.startsWith("/golang") ||
    pathname.startsWith("/databases") ||
    pathname.startsWith("/sql") ||
    pathname.startsWith("/cheatsheets") ||
    pathname.startsWith("/go-guide") ||
    pathname.startsWith("/go-concurrency-labs") ||
    pathname.startsWith("/go-machine-coding") ||
    pathname.startsWith("/sql-guide") ||
    pathname.startsWith("/postgresql-ops") ||
    pathname.startsWith("/lld-guide") ||
    pathname.startsWith("/system-design-guide") ||
    pathname.startsWith("/python-dsa") ||
    pathname.startsWith("/atcoder") ||
    pathname.startsWith("/infra") ||
    pathname.startsWith("/linux-bash") ||
    pathname.startsWith("/git") ||
    pathname.startsWith("/github-actions") ||
    pathname.startsWith("/kubernetes") ||
    pathname.startsWith("/docker") ||
    pathname.startsWith("/cloud-security") ||
    pathname.startsWith("/projects-blueprint") ||
    pathname.startsWith("/labs") ||
    pathname.startsWith("/go-k8s-roadmap") ||
    pathname.startsWith("/workshops") ||
    pathname.startsWith("/interview") ||
    pathname.startsWith("/internals") ||
    pathname === "/lld" ||
    pathname.startsWith("/lld/") ||
    pathname.startsWith("/lld-practice") ||
    pathname.startsWith("/go-practice") ||
    pathname.startsWith("/machine-coding") ||
    pathname === "/hld" ||
    pathname.startsWith("/hld/") ||
    pathname.startsWith("/db-design");

  if (isBarePage) {
    return <div className="w-full h-screen overflow-auto">{children}</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden w-full bg-background text-foreground">
      <Sidebar isAdmin={isAdmin} />
      <main
        className={
          isFill
            ? "flex min-h-0 min-w-0 flex-1 flex-col h-full pt-14 md:pt-0"
            : "flex-1 min-w-0 overflow-y-auto w-full h-full px-4 py-6 md:px-8 lg:px-10 pt-[calc(1rem+3.5rem)] md:pt-7"
        }
      >
        {isFill ? (
          children
        ) : (
          <div className={isFullWidth ? "w-full min-w-0" : isWide ? "max-w-6xl mx-auto min-w-0" : "max-w-5xl mx-auto min-w-0"}>{children}</div>
        )}
      </main>
    </div>
  );
}
