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
  Presentation,
  ListOrdered,
  ShieldCheck,
  Rocket,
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
      { name: "SQL Study Guide", href: "/sql-guide", icon: Table2 },
      { name: "PG Ops Guide", href: "/postgresql-ops", icon: DatabaseZap },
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
        name: "HLD Study Book",
        href: "/hld",
        icon: Network,
        isActive: (pathname) => pathname === "/hld" || pathname.startsWith("/hld/"),
      },
      {
        name: "System Design Guide",
        href: "/system-design-guide",
        icon: FileText,
        isActive: (pathname) => pathname.startsWith("/system-design-guide"),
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
        name: "Go Concurrency Labs",
        href: "/go-concurrency-labs",
        icon: Workflow,
        isActive: (pathname) => pathname.startsWith("/go-concurrency-labs"),
      },
      {
        name: "Go Machine Coding",
        href: "/go-machine-coding",
        icon: ListOrdered,
        isActive: (pathname) => pathname.startsWith("/go-machine-coding"),
      },
      {
        name: "Go Coding Arena",
        href: "/go-practice",
        icon: Target,
        adminOnly: true,
        isActive: (pathname) => pathname.startsWith("/go-practice"),
      },
      {
        name: "Go Interview Bank",
        href: "/interview/golang",
        icon: Code2,
        isActive: (pathname) => pathname.startsWith("/interview/golang"),
      },
      {
        name: "Go Study Guide",
        href: "/go-guide",
        icon: ScrollText,
        isActive: (pathname) => pathname.startsWith("/go-guide"),
      },
    ],
  },
  {
    label: "Infra & Daily Craft",
    items: [
      {
        name: "Go + K8s Roadmap (Start)",
        href: "/go-k8s-roadmap",
        icon: Compass,
        isActive: (pathname) => pathname.startsWith("/go-k8s-roadmap"),
      },
      {
        name: "Flagship Projects (Go+K8s)",
        href: "/projects-blueprint",
        icon: Rocket,
        isActive: (pathname) => pathname.startsWith("/projects-blueprint"),
      },
      {
        name: "Cloud Security & IAM",
        href: "/cloud-security",
        icon: ShieldCheck,
        isActive: (pathname) => pathname.startsWith("/cloud-security"),
      },
      {
        name: "Infra & Production",
        href: "/infra",
        icon: Server,
        isActive: (pathname) => pathname.startsWith("/infra"),
      },
      {
        name: "GitHub Actions",
        href: "/github-actions",
        icon: Workflow,
        isActive: (pathname) => pathname.startsWith("/github-actions"),
      },
      {
        name: "Kubernetes",
        href: "/kubernetes",
        icon: Boxes,
        isActive: (pathname) => pathname.startsWith("/kubernetes"),
      },
      {
        name: "Docker & Containers",
        href: "/docker",
        icon: Container,
        isActive: (pathname) => pathname.startsWith("/docker"),
      },
      { name: "Linux & Bash", href: "/linux-bash", icon: SquareTerminal },
      { name: "Git", href: "/git", icon: GitBranch },
      {
        name: "Git Interview Bank",
        href: "/interview/git",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/git"),
      },
      {
        name: "Actions Interview Bank",
        href: "/interview/github-actions",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/github-actions"),
      },
      {
        name: "K8s Interview Bank",
        href: "/interview/kubernetes",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/kubernetes"),
      },
      {
        name: "CloudSec Interview Bank",
        href: "/interview/cloud-security",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/cloud-security"),
      },
      {
        name: "Docker Interview Bank",
        href: "/interview/docker",
        icon: MessagesSquare,
        isActive: (pathname) => pathname.startsWith("/interview/docker"),
      },
    ],
  },
  {
    label: "Live Workshops",
    items: [
      {
        name: "Git & GitHub Workshop",
        href: "/workshops/git-github",
        icon: Presentation,
        isActive: (pathname) => pathname.startsWith("/workshops/git-github"),
      },
      {
        name: "Docker & Compose Workshop",
        href: "/workshops/docker",
        icon: Presentation,
        isActive: (pathname) => pathname.startsWith("/workshops/docker"),
      },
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
