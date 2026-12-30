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
  Presentation,
  ListOrdered,
  ShieldCheck,
  Rocket,
} from "lucide-react";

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
      { name: "Python DSA Arsenal", href: "/python-dsa", icon: Swords },
      { name: "AtCoder & Practice Hub", href: "/atcoder", icon: Target },
      { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
      { name: "Review", href: "/review", icon: RotateCcw, badge: "dsa-review" },
      { name: "Completed", href: "/completed", icon: CheckCircle },
      { name: "Statistics", href: "/stats", icon: BarChart },
    ],
  },
  {
    label: "Databases",
    items: [
      {
        name: "1. SQL Practice",
        href: "/sql",
        icon: Database,
        adminOnly: true,
        isActive: (pathname) =>
          pathname === "/sql" ||
          pathname.startsWith("/sql/problem") ||
          pathname.startsWith("/sql/prerequisites") ||
          pathname.startsWith("/sql/bookmarks") ||
          pathname.startsWith("/sql/completed"),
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
        name: "2. DB Study Path",
        href: "/databases",
        icon: BookOpen,
        isActive: (pathname) => pathname === "/databases" || pathname.startsWith("/databases/"),
      },
      {
        name: "3. DB Interview Bank",
        href: "/interview/databases",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/databases"),
      },
      {
        name: "4. SQL Cheat Sheet",
        href: "/cheatsheets/sql",
        icon: Table2,
        isActive: (pathname) => pathname.startsWith("/cheatsheets/sql"),
      },
    ],
  },
  {
    label: "LLD & Machine Coding",
    items: [
      {
        name: "LLD Practice Arena",
        href: "/lld-practice",
        icon: Target,
        adminOnly: true,
        isActive: (pathname) => pathname.startsWith("/lld-practice"),
      },
      {
        name: "Machine Coding Ladder",
        href: "/machine-coding",
        icon: ListOrdered,
        isActive: (pathname) => pathname.startsWith("/machine-coding"),
      },
      {
        name: "LLD Study Book",
        href: "/lld",
        icon: Shapes,
        isActive: (pathname) => pathname === "/lld" || pathname.startsWith("/lld/"),
      },
      {
        name: "Python LLD Guide",
        href: "/lld-guide",
        icon: Boxes,
        isActive: (pathname) => pathname.startsWith("/lld-guide"),
      },
    ],
  },
  {
    label: "HLD & System Design",
    items: [
      {
        name: "1. HLD Study Path",
        href: "/hld",
        icon: Network,
        isActive: (pathname) => pathname === "/hld" || pathname.startsWith("/hld/"),
      },
      {
        name: "2. System Design Cheat Sheet",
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
        name: "Go Coding Arena",
        href: "/go-practice",
        icon: Target,
        adminOnly: true,
        isActive: (pathname) => pathname.startsWith("/go-practice"),
      },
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
      { name: "1. Linux & Bash", href: "/linux-bash", icon: SquareTerminal },
      { name: "2. Git", href: "/git", icon: GitBranch },
      {
        name: "3. Docker & Containers",
        href: "/docker",
        icon: Container,
        isActive: (pathname) => pathname.startsWith("/docker") || pathname.startsWith("/workshops/docker"),
      },
      {
        name: "4. Kubernetes",
        href: "/kubernetes",
        icon: Boxes,
        isActive: (pathname) => pathname.startsWith("/kubernetes"),
      },
      {
        name: "5. GitHub Actions",
        href: "/github-actions",
        icon: Workflow,
        isActive: (pathname) => pathname.startsWith("/github-actions"),
      },
      {
        name: "6. Infra & Production",
        href: "/infra",
        icon: Server,
        isActive: (pathname) => pathname.startsWith("/infra"),
      },
      {
        name: "7. Cloud Security & IAM",
        href: "/cloud-security",
        icon: ShieldCheck,
        isActive: (pathname) => pathname.startsWith("/cloud-security"),
      },
      {
        name: "8. Flagship Projects (Go+K8s)",
        href: "/projects-blueprint",
        icon: Rocket,
        isActive: (pathname) => pathname.startsWith("/projects-blueprint"),
      },
    ],
  },
  {
    label: "Practice & Productivity",
    items: [
      {
        name: "Live Cloud & DB Labs",
        href: "/labs",
        icon: Rocket,
        isActive: (pathname) => pathname.startsWith("/labs"),
      },
      {
        name: "Interview Tracks (Tech + STAR)",
        href: "/interview",
        icon: MessagesSquare,
        isActive: (pathname) => pathname === "/interview" || pathname === "/interview/behavioral",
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
