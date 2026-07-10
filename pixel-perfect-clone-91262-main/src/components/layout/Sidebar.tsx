import { Link, useLocation } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  History,
  Plus,
  Users,
  GraduationCap,
  Shield,
  X,
} from "lucide-react";
import type { Role } from "@/types/api";
import { cn } from "@/lib/utils";

interface Item {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Role[];
}

const ITEMS: Item[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { to: "/seminars", label: "Seminars", icon: BookOpen, roles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
  { to: "/seminars/new", label: "Create Session", icon: Plus, roles: ["INSTRUCTOR", "ADMIN"] },
  { to: "/history", label: "History", icon: History, roles: ["INSTRUCTOR", "ADMIN"] },
  { to: "/admin/students", label: "Students", icon: GraduationCap, roles: ["ADMIN"] },
  { to: "/admin/sessions", label: "All Sessions", icon: Users, roles: ["ADMIN"] },
];

export function Sidebar({
  role,
  onNavigate,
  mobile = false,
  onClose,
}: {
  role: Role;
  onNavigate?: () => void;
  mobile?: boolean;
  onClose?: () => void;
}) {
  const { pathname } = useLocation();
  const items = ITEMS.filter((i) => i.roles.includes(role));

  return (
    <aside
      className={cn(
        "flex h-full w-64 shrink-0 flex-col border-r border-border bg-sidebar",
        mobile && "shadow-xl",
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Link to="/dashboard" className="flex items-center gap-2" onClick={onNavigate}>
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Shield className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            EduCast AI
          </span>
        </Link>
        {mobile ? (
          <button
            onClick={onClose}
            className="rounded-md p-1 text-sidebar-foreground/70 hover:bg-sidebar-accent"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active =
            pathname === item.to ||
            (item.to !== "/dashboard" && pathname.startsWith(item.to + "/"));
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-y-1 left-0 w-1 rounded-r bg-primary"
                />
              )}
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4 text-xs text-sidebar-foreground/50">
        v1.0 · Live Seminar Platform
      </div>
    </aside>
  );
}
