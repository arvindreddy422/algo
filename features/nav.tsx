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
  Server,
  Swords,
  Target,
  Workflow,
  Container,
} from "lucide-react";
import { PARTS as dbDesignParts } from "@/lib/db-design/outline";

export type NavBadge = "dsa-review" | "sql-review";

export type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: NavBadge;
  adminOnly?: boolean;
  isActive?: (pathname: string) => boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
  adminOnly?: boolean;
};

export const navGroups: NavGroup[] = [
  {
    label: "DSA",
    adminOnly: true,
    items: [
      { name: "Dashboard", href: "/", icon: Home, isActive: (pathname) => pathname === "/" },
      { name: "Python DSA Arsenal", href: "/cheatsheets/python-dsa", icon: Swords },
      { name: "AtCoder & Practice Hub", href: "/cheatsheets/atcoder", icon: Target },
      { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
      { name: "Review", href: "/review", icon: RotateCcw, badge: "dsa-review" },
      { name: "Completed", href: "/completed", icon: CheckCircle },
      { name: "Statistics", href: "/stats", icon: BarChart },
    ],
  },
  {
    label: "Databases",
    items: [
      { name: "DB Roadmap (Start)", href: "/databases", icon: Compass },
      {
        name: "1. SQL Practice",
        href: "/sql",
        icon: Database,
        adminOnly: true,
        isActive: (pathname) => pathname === "/sql" || pathname.startsWith("/sql/problem") || pathname === "/sql/prerequisites" || pathname === "/sql/bookmarks" || pathname === "/sql/completed",
      },
      {
        name: "SQL Review",
        href: "/sql/review",
        icon: RotateCcw,
        badge: "sql-review",
        adminOnly: true,
        isActive: (pathname) => pathname.startsWith("/sql/review"),
      },
      {
        name: "2. DB Design Book",
        href: "/db-design",
        icon: Boxes,
        isActive: (pathname) =>
          pathname === "/db-design" || dbDesignParts.some((part) => part.slugs.some((slug) => pathname === `/db-design/${slug}`)),
      },
      {
        name: "3. Postgres Internals",
        href: "/internals",
        icon: BookOpen,
        isActive: (pathname) => pathname.startsWith("/internals"),
      },
      {
        name: "4. Postgres Interviews",
        href: "/interview/databases",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/databases"),
      },
      { name: "SQL Cheat Sheet", href: "/cheatsheets/sql", icon: Table2 },
      { name: "PG Ops Reference", href: "/cheatsheets/postgresql", icon: DatabaseZap },
    ],
  },
  {
    label: "LLD & Machine Coding",
    items: [
      {
        name: "LLD Study Book",
        href: "/lld",
        icon: Shapes,
        isActive: (pathname) => pathname === "/lld" || pathname.startsWith("/lld/"),
      },
      {
        name: "Python LLD Cheat Sheet",
        href: "/cheatsheets/lld",
        icon: Boxes,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/lld"),
      },
    ],
  },
  {
    label: "HLD & System Design",
    items: [
      {
        name: "HLD Study Book",
        href: "/hld",
        icon: Network,
        isActive: (pathname) => pathname === "/hld" || pathname.startsWith("/hld/"),
      },
      {
        name: "System Design Cheat Sheet",
        href: "/cheatsheets/system-design",
        icon: FileText,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/system-design"),
      },
    ],
  },
  {
    label: "Golang",
    items: [
      {
        name: "Go Study Path",
        href: "/golang",
        icon: Code,
        isActive: (pathname) => pathname === "/golang" || pathname.startsWith("/golang/"),
      },
      {
        name: "Go Interview Bank",
        href: "/interview/golang",
        icon: Code2,
        isActive: (pathname) => pathname.startsWith("/interview/golang"),
      },
      {
        name: "Go Cheat Sheet",
        href: "/cheatsheets/go",
        icon: ScrollText,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/go"),
      },
    ],
  },
  {
    label: "Infra & Daily Craft",
    items: [
      {
        name: "Infra & Production",
        href: "/cheatsheets/infra",
        icon: Server,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/infra"),
      },
      {
        name: "GitHub Actions",
        href: "/cheatsheets/github-actions",
        icon: Workflow,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/github-actions"),
      },
      {
        name: "Kubernetes",
        href: "/cheatsheets/kubernetes",
        icon: Boxes,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/kubernetes"),
      },
      {
        name: "Docker & Containers",
        href: "/cheatsheets/docker",
        icon: Container,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/docker"),
      },
      { name: "Linux & Bash", href: "/cheatsheets/bash", icon: SquareTerminal },
      { name: "Git", href: "/cheatsheets/git", icon: GitBranch },
    ],
  },
  {
    label: "Practice & Productivity",
    items: [
      {
        name: "Interview Tracks",
        href: "/interview",
        icon: MessagesSquare,
        isActive: (pathname) => pathname === "/interview",
      },
      { name: "Whiteboard", href: "/whiteboard", icon: PenLine, isActive: (pathname) => pathname.startsWith("/whiteboard") },
      { name: "Daily", href: "/daily", icon: NotebookPen, isActive: (pathname) => pathname.startsWith("/daily") },
      { name: "Notes", href: "/notes", icon: Library, isActive: (pathname) => pathname.startsWith("/notes") },
      { name: "Imp", href: "/imp", icon: Link2, isActive: (pathname) => pathname.startsWith("/imp") },
      { name: "21 Days", href: "/plan", icon: CalendarCheck, isActive: (pathname) => pathname.startsWith("/plan") },
      { name: "PDF Notes", href: "/pdfs", icon: FileText, adminOnly: true, isActive: (pathname) => pathname.startsWith("/pdfs") },
    ],
  },
];

export function isNavItemActive(item: NavItem, pathname: string) {
  if (item.isActive) return item.isActive(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
