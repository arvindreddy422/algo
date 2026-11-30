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
  Sparkles,
  SquareTerminal,
  Timer,
  Table2,
  DatabaseZap,
  MessagesSquare,
  Code2,
  Brain,
  Map,
  Boxes,
  Network,
} from "lucide-react";
import { goLevels } from "@/lib/golang/catalog";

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
    label: "Math",
    items: [
      {
        name: "Tricks",
        href: "/math",
        icon: Sparkles,
        isActive: (pathname) =>
          pathname === "/math" || (pathname.startsWith("/math/") && !pathname.startsWith("/math/practice")),
      },
      {
        name: "Practice",
        href: "/math/practice",
        icon: Timer,
        isActive: (pathname) => pathname.startsWith("/math/practice"),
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
    label: "Mind",
    adminOnly: true,
    items: [
      {
        name: "Library",
        href: "/mind",
        icon: Brain,
        isActive: (pathname) => pathname === "/mind",
      },
      {
        name: "Roadmap",
        href: "/mind/roadmap",
        icon: Map,
        isActive: (pathname) => pathname.startsWith("/mind/roadmap"),
      },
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
    ],
  },
];

export function isNavItemActive(item: NavItem, pathname: string) {
  if (item.isActive) return item.isActive(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
