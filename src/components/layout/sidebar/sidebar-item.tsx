"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { SidebarNavItem } from "@/types/navigation";
import { isNavItemActive } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type SidebarItemProps = {
  item: SidebarNavItem;
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
};

export function SidebarItem({ item, pathname, collapsed, onNavigate }: SidebarItemProps) {
  const Icon = item.icon;
  const active = isNavItemActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-200",
        "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100",
        active && "bg-slate-100/90 text-blue-600 dark:bg-slate-800/80 dark:text-blue-400",
        collapsed && "justify-center px-2"
      )}
      title={collapsed ? item.label : undefined}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active-bar"
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-blue-500"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <span
        className={cn(
          "relative grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors duration-200",
          "text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200",
          active && "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
          !active && "bg-transparent"
        )}
      >
        <Icon size={16} />
      </span>
      {!collapsed && <span className="relative truncate">{item.label}</span>}
    </Link>
  );
}
