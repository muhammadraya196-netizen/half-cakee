"use client";

import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { SidebarNavGroup } from "@/types/navigation";
import { isNavItemActive } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";

type SidebarGroupProps = {
  group: SidebarNavGroup;
  pathname: string;
  collapsed: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
};

export function SidebarGroup({
  group,
  pathname,
  collapsed,
  isOpen,
  onToggle,
  onNavigate
}: SidebarGroupProps) {
  const GroupIcon = group.icon;
  const hasActiveChild = group.items.some((item) => isNavItemActive(pathname, item.href));

  if (collapsed) {
    return (
      <div className="space-y-0.5 border-t border-slate-200/50 pt-2 first:border-t-0 first:pt-0 dark:border-slate-800/70">
        {group.items.map((item) => (
          <SidebarItem key={item.href} item={item} pathname={pathname} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors duration-200",
          "hover:bg-slate-100/60 dark:hover:bg-slate-800/50",
          hasActiveChild && "text-blue-600 dark:text-blue-400"
        )}
      >
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "grid h-6 w-6 place-items-center rounded-md text-slate-400",
              hasActiveChild && "text-blue-600 dark:text-blue-400"
            )}
          >
            <GroupIcon size={13} />
          </span>
          <span className="section-label">{group.label}</span>
        </span>
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={14} className="text-slate-400" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-0.5 pb-1 pl-2">
              {group.items.map((item) => (
                <SidebarItem key={item.href} item={item} pathname={pathname} collapsed={collapsed} onNavigate={onNavigate} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
