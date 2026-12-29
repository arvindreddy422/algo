"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Moon, Sun, ChevronDown, ChevronLeft, ChevronRight, X, LogOut, Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useSqlStore } from "@/store/useSqlStore";
import { countDue } from "@/features/study/schedule";
import { isNavItemActive, navGroups } from "@/features/nav";
import { logoutAction } from "@/app/actions/auth";

function NavContent({
  collapsed,
  isAdmin,
  onLinkClick,
}: {
  collapsed: boolean;
  isAdmin: boolean;
  onLinkClick?: () => void;
}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [fontSize, setFontSize] = useState<"compact" | "comfort" | "large">("comfort");
  const { problems, isProblemsLoaded, dueCounts } = useAppStore();
  const { sqlProblems, isInitialized: sqlLoaded } = useSqlStore();

  const visibleGroups = useMemo(
    () =>
      navGroups
        .filter((group) => isAdmin || !group.adminOnly)
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => isAdmin || !item.adminOnly),
        }))
        .filter((group) => group.items.length > 0),
    [isAdmin]
  );

  const activeGroupLabels = useMemo(
    () =>
      new Set(
        visibleGroups
          .filter((group) => group.items.some((item) => isNavItemActive(item, pathname)))
          .map((group) => group.label)
      ),
    [pathname, visibleGroups]
  );

  // All sections start collapsed; the active route's section opens.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem("study-font-size");
      if (saved === "compact" || saved === "comfort" || saved === "large") {
        setFontSize(saved);
        document.documentElement.dataset.fontSize = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const changeFontSize = (next: "compact" | "comfort" | "large") => {
    setFontSize(next);
    document.documentElement.dataset.fontSize = next;
    try {
      window.localStorage.setItem("study-font-size", next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const label of activeGroupLabels) next[label] = true;
      return next;
    });
  }, [activeGroupLabels]);

  const badges = {
    "dsa-review": isProblemsLoaded ? countDue(problems) : dueCounts.dsa,
    "sql-review": sqlLoaded ? countDue(sqlProblems) : dueCounts.sql,
  };

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const linkClass = (active: boolean) =>
    cn(
      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors relative",
      active
        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50"
    );

  return (
    <>
      <div className={cn("mb-8 flex items-center gap-2", collapsed ? "px-3 justify-center" : "px-6")}>
        <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white flex items-center justify-center flex-shrink-0">
          <span className="text-white dark:text-zinc-900 font-bold font-mono">D</span>
        </div>
        {!collapsed && (
          <span className="font-semibold text-lg tracking-tight whitespace-nowrap">DSA Coach</span>
        )}
      </div>

      <nav className="flex-1 px-3 space-y-2 overflow-y-auto pb-4">
        {visibleGroups.map((group) => {
          const isOpen = collapsed || !!openGroups[group.label];
          const groupBadge = group.items.reduce(
            (sum, item) => sum + (item.badge ? badges[item.badge] : 0),
            0
          );

          return (
            <div key={group.label}>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.label)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors rounded-md"
                >
                  <span className="flex-1 text-left truncate">{group.label}</span>
                  {groupBadge > 0 && !isOpen && (
                    <span className="text-[10px] font-semibold normal-case tracking-normal bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                      {groupBadge}
                    </span>
                  )}
                  <ChevronDown
                    className={cn(
                      "w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
              )}
              {isOpen && (
                <div className={cn("space-y-1", !collapsed && "mt-1")}>
                  {group.items.map((item) => {
                    const active = isNavItemActive(item, pathname);
                    const badge = item.badge ? badges[item.badge] : 0;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onLinkClick}
                        title={collapsed ? item.name : undefined}
                        className={cn(linkClass(active), collapsed && "justify-center px-2")}
                      >
                        <item.icon className="w-4 h-4 flex-shrink-0" />
                        {!collapsed && (
                          <>
                            {item.name}
                            {badge > 0 && (
                              <span className="ml-auto text-[10px] font-semibold bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                                {badge}
                              </span>
                            )}
                          </>
                        )}
                        {collapsed && badge > 0 && (
                          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-purple-500" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className={cn("mt-auto border-t border-sidebar-border pt-3 space-y-1", collapsed ? "px-3" : "px-4")}>
        {isAdmin && (
          <Link
            href="/admin"
            onClick={onLinkClick}
            title={collapsed ? "Admin" : undefined}
            className={cn(linkClass(pathname.startsWith("/admin")), collapsed && "justify-center px-2")}
          >
            <Shield className="w-4 h-4 flex-shrink-0" />
            {!collapsed && "Admin"}
          </Link>
        )}
        {mounted && !collapsed && (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <span className="text-xs font-medium text-muted-foreground">Text Size</span>
            <div className="inline-flex rounded-md border border-sidebar-border bg-background/60 p-0.5 text-[11px] font-semibold">
              {(
                [
                  { id: "compact", label: "A-" },
                  { id: "comfort", label: "A" },
                  { id: "large", label: "A+" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => changeFontSize(opt.id)}
                  className={cn(
                    "rounded px-1.5 py-0.5 transition-colors",
                    fontSize === opt.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title={collapsed ? (theme === "dark" ? "Light Mode" : "Dark Mode") : undefined}
            className={cn(
              "flex items-center gap-3 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors py-2 w-full rounded-md px-2 hover:bg-zinc-100 dark:hover:bg-zinc-800",
              collapsed && "justify-center px-0"
            )}
          >
            {theme === "dark" ? <Sun className="w-4 h-4 flex-shrink-0" /> : <Moon className="w-4 h-4 flex-shrink-0" />}
            {!collapsed && (theme === "dark" ? "Light Mode" : "Dark Mode")}
          </button>
        )}

        <form action={logoutAction} className="w-full">
          <button
            type="submit"
            title={collapsed ? "Logout" : undefined}
            className={cn(
              "flex items-center gap-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors py-2 w-full rounded-md px-2",
              collapsed && "justify-center px-0"
            )}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && "Logout"}
          </button>
        </form>
      </div>
    </>
  );
}

export function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <div className="print:hidden md:hidden fixed top-0 left-0 right-0 z-30 flex items-center gap-3 px-4 py-3 bg-sidebar text-sidebar-foreground border-b border-sidebar-border">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="w-8 h-8 flex items-center justify-center rounded-md text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-zinc-900 dark:bg-white flex items-center justify-center">
            <span className="text-white dark:text-zinc-900 font-bold font-mono text-xs">D</span>
          </div>
          <span className="font-semibold text-base tracking-tight">DSA Coach</span>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={cn(
          "print:hidden md:hidden fixed top-0 left-0 z-50 h-full w-72 bg-sidebar text-sidebar-foreground flex flex-col pt-6 pb-4 shadow-2xl transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <NavContent collapsed={false} isAdmin={isAdmin} onLinkClick={() => setMobileOpen(false)} />
      </div>

      <div
        className={cn(
          "print:hidden hidden md:flex flex-col h-full border-r border-sidebar-border bg-sidebar text-sidebar-foreground pt-6 pb-4 relative transition-all duration-300 ease-in-out",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <NavContent collapsed={collapsed} isAdmin={isAdmin} />

        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-8 z-10 w-6 h-6 rounded-full bg-card border border-sidebar-border flex items-center justify-center text-muted-foreground hover:text-foreground shadow-sm transition-colors"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </div>
    </>
  );
}
