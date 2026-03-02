"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Plus,
  FolderOpen,
  Clock,
  Database,
  Workflow,
  Cloud,
  Sparkles,
  Store,
  Code2,
  Search,
  LayoutDashboard,
  Sparkle,
  Bell,
  History,
  Warehouse,
  ListTodo,
  Upload,
  CircleDot,
  Brain,
  TestTube,
  Layers,
  Network,
  Zap,
  Shield,
  Lightbulb,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const workspaceNav: NavItem[] = [
  { title: "Workspace", href: "#", icon: <FolderOpen className="h-4 w-4" /> },
  { title: "Recents", href: "#", icon: <Clock className="h-4 w-4" /> },
  { title: "Catalog", href: "/catalog", icon: <Database className="h-4 w-4" />, badge: "New" },
  { title: "Governance Hub", href: "/governance", icon: <Shield className="h-4 w-4" />, badge: "New" },
  { title: "Jobs & Pipelines", href: "#", icon: <Workflow className="h-4 w-4" /> },
  { title: "Compute", href: "#", icon: <Cloud className="h-4 w-4" /> },
  { title: "Discover", href: "#", icon: <Sparkles className="h-4 w-4" /> },
  { title: "Marketplace", href: "#", icon: <Store className="h-4 w-4" /> },
];

const sqlNav: NavItem[] = [
  { title: "SQL Editor", href: "/sql-editor", icon: <Code2 className="h-4 w-4" />, badge: "New" },
  { title: "Queries", href: "#", icon: <Search className="h-4 w-4" /> },
  { title: "Dashboards", href: "#", icon: <LayoutDashboard className="h-4 w-4" /> },
  { title: "Genie", href: "#", icon: <Sparkle className="h-4 w-4" /> },
  { title: "Alerts", href: "#", icon: <Bell className="h-4 w-4" /> },
  { title: "Query History", href: "#", icon: <History className="h-4 w-4" /> },
  { title: "SQL Warehouses", href: "#", icon: <Warehouse className="h-4 w-4" /> },
];

const dataEngNav: NavItem[] = [
  { title: "Runs", href: "#", icon: <ListTodo className="h-4 w-4" /> },
  { title: "Data Ingestion", href: "#", icon: <Upload className="h-4 w-4" /> },
];

const aiNav: NavItem[] = [
  { title: "Playground", href: "#", icon: <CircleDot className="h-4 w-4" /> },
  { title: "Agents", href: "/agents", icon: <Brain className="h-4 w-4" />, badge: "New" },
  { title: "AI Gateway", href: "/ai-gateway", icon: <Zap className="h-4 w-4" />, badge: "New" },
  { title: "Experiments", href: "#", icon: <TestTube className="h-4 w-4" /> },
  { title: "Features", href: "#", icon: <Layers className="h-4 w-4" /> },
  { title: "Models", href: "#", icon: <Network className="h-4 w-4" /> },
  { title: "Serving", href: "#", icon: <Zap className="h-4 w-4" /> },
];

function NavSection({
  label,
  items,
  currentPath,
}: {
  label?: string;
  items: NavItem[];
  currentPath: string;
}) {
  return (
    <div className="mb-1">
      {label && (
        <div className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
          {label}
        </div>
      )}
      {items.map((item) => {
        const isActive = item.href !== "#" && currentPath.startsWith(item.href);
        return (
          <Link
            key={item.title}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 px-3 py-1.5 text-[13px] rounded-md mx-1 transition-colors",
              isActive
                ? "bg-sidebar-accent text-sidebar-foreground font-medium"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
            )}
          >
            <span className={cn(isActive ? "text-primary" : "text-muted-foreground")}>
              {item.icon}
            </span>
            <span className="truncate">{item.title}</span>
            {item.badge === "New" && (
              <Lightbulb className="ml-auto h-3.5 w-3.5 text-amber-500" />
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[var(--sidebar-width)] bg-sidebar-bg border-r border-sidebar-border flex flex-col shrink-0 h-full overflow-y-auto hide-scrollbar">
      {/* New button */}
      <div className="p-2">
        <button className="flex items-center gap-2 w-full px-3 py-1.5 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" />
          New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar py-1">
        <NavSection items={workspaceNav} currentPath={pathname} />

        <div className="mx-3 my-2 border-t border-sidebar-border" />
        <NavSection label="SQL" items={sqlNav} currentPath={pathname} />

        <div className="mx-3 my-2 border-t border-sidebar-border" />
        <NavSection label="Data Engineering" items={dataEngNav} currentPath={pathname} />

        <div className="mx-3 my-2 border-t border-sidebar-border" />
        <NavSection label="AI/ML" items={aiNav} currentPath={pathname} />
      </div>
    </aside>
  );
}
