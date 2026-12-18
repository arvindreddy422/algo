import type { LucideIcon } from "lucide-react";
import {
  Home,
  Bookmark,
  CheckCircle,
  BarChart,
  RotateCcw,
  Database,
  PenLine,
  NotebookPen,
  Library,
  Code,
  FileText,
  GitBranch,
  ScrollText,
  SquareTerminal,
  Link2,
  CalendarCheck,
  Table2,
  DatabaseZap,
  MessagesSquare,
  Code2,
  BookOpen,
  Boxes,
  Shapes,
  Network,
  Compass,
  KeyRound,
  ShieldCheck,
  Gauge,
  Archive,
  Building2,
  ListChecks,
} from "lucide-react";
import { goLevels } from "@/lib/golang/catalog";
import { PARTS as dbDesignParts } from "@/lib/db-design/outline";

export type NavBadge = "dsa-review" | "sql-review";

export type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: NavBadge;
  isActive?: (pathname: string) => boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
  adminOnly?: boolean;
};

const dbDesignIcon: Record<(typeof dbDesignParts)[number]["id"], LucideIcon> = {
  method: Compass,
  model: Boxes,
  identity: KeyRound,
  integrity: ShieldCheck,
  indexes: Gauge,
  lifetime: Archive,
  patterns: Shapes,
  systems: Building2,
  rules: ListChecks,
  practice: PenLine,
};

export const navGroups: NavGroup[] = [
  {
    label: "Algorithms",
    adminOnly: true,
    items: [
      { name: "Dashboard", href: "/", icon: Home, isActive: (pathname) => pathname === "/" },
      { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
      { name: "Review", href: "/review", icon: RotateCcw, badge: "dsa-review" },
      { name: "Completed", href: "/completed", icon: CheckCircle },
      { name: "Statistics", href: "/stats", icon: BarChart },
    ],
  },
  {
    label: "Databases",
    adminOnly: true,
    items: [
      {
        name: "SQL Practice",
        href: "/sql",
        icon: Database,
        isActive: (pathname) => pathname === "/sql" || pathname.startsWith("/sql/problem") || pathname === "/sql/prerequisites",
      },
      { name: "SQL Review", href: "/sql/review", icon: RotateCcw, badge: "sql-review", isActive: (pathname) => pathname.startsWith("/sql/review") },
      { name: "SQL Bookmarks", href: "/sql/bookmarks", icon: Bookmark, isActive: (pathname) => pathname.startsWith("/sql/bookmarks") },
      { name: "SQL Completed", href: "/sql/completed", icon: CheckCircle, isActive: (pathname) => pathname.startsWith("/sql/completed") },
    ],
  },
  {
    label: "Go",
    items: [
      { name: "Path", href: "/golang", icon: Code, isActive: (pathname) => pathname === "/golang" },
      ...goLevels.map((level) => ({
        name: `${level.n} ${level.short}`,
        href: `/golang/${level.slug}`,
        icon: level.icon,
      })),
    ],
  },
  {
    label: "Cheat sheets",
    items: [
      {
        name: "Go cheat sheet",
        href: "/cheatsheets/go",
        icon: ScrollText,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/go"),
      },
      { name: "Git cheat sheet", href: "/cheatsheets/git", icon: GitBranch },
      { name: "Bash cheat sheet", href: "/cheatsheets/bash", icon: SquareTerminal },
      { name: "SQL cheat sheet", href: "/cheatsheets/sql", icon: Table2 },
      { name: "PostgreSQL cheat sheet", href: "/cheatsheets/postgresql", icon: DatabaseZap },
      {
        name: "LLD cheat sheet",
        href: "/cheatsheets/lld",
        icon: Boxes,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/lld"),
      },
      {
        name: "System Design cheat sheet",
        href: "/cheatsheets/system-design",
        icon: Network,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/system-design"),
      },
    ],
  },
  {
    label: "Reference",
    adminOnly: true,
    items: [
      { name: "PDF Notes", href: "/pdfs", icon: FileText, isActive: (pathname) => pathname.startsWith("/pdfs") },
    ],
  },
  {
    label: "Interview",
    items: [
      {
        name: "Tracks",
        href: "/interview",
        icon: MessagesSquare,
        isActive: (pathname) => pathname === "/interview",
      },
      {
        name: "Golang",
        href: "/interview/golang",
        icon: Code2,
        isActive: (pathname) => pathname.startsWith("/interview/golang"),
      },
      {
        name: "Database interviews",
        href: "/interview/databases",
        icon: Database,
        isActive: (pathname) => pathname.startsWith("/interview/databases"),
      },
      {
        name: "Database internals",
        href: "/internals",
        icon: BookOpen,
        isActive: (pathname) => pathname.startsWith("/internals"),
      },
      {
        name: "Low-level design",
        href: "/lld",
        icon: Shapes,
        isActive: (pathname) => pathname === "/lld" || pathname.startsWith("/lld/"),
      },
    ],
  },
  {
    label: "DB Design",
    items: [
      {
        name: "Book",
        href: "/db-design",
        icon: BookOpen,
        isActive: (pathname) => pathname === "/db-design",
      },
      ...dbDesignParts.map((part) => ({
        name: part.short,
        href: `/db-design/${part.slugs[0]}`,
        icon: dbDesignIcon[part.id],
        isActive: (pathname: string) => part.slugs.some((slug) => pathname === `/db-design/${slug}`),
      })),
    ],
  },
  {
    label: "Practice Hub",
    items: [
      { name: "Whiteboard", href: "/whiteboard", icon: PenLine, isActive: (pathname) => pathname.startsWith("/whiteboard") },
    ],
  },
  {
    label: "Productivity",
    items: [
      { name: "Daily", href: "/daily", icon: NotebookPen, isActive: (pathname) => pathname.startsWith("/daily") },
      { name: "Notes", href: "/notes", icon: Library, isActive: (pathname) => pathname.startsWith("/notes") },
      { name: "Imp", href: "/imp", icon: Link2, isActive: (pathname) => pathname.startsWith("/imp") },
      { name: "21 Days", href: "/plan", icon: CalendarCheck, isActive: (pathname) => pathname.startsWith("/plan") },
    ],
  },
];

export function isNavItemActive(item: NavItem, pathname: string) {
  if (item.isActive) return item.isActive(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
