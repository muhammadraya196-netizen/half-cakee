"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MapPin, PanelLeftClose, PanelLeftOpen, User } from "lucide-react";
import { sidebarNavigation } from "@/config/sidebar";
import { getInitialOpenGroups } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "../logo";
import { RealtimeStatus } from "@/components/ui/realtime-status";
import { SidebarGroup } from "./sidebar-group";
import { SidebarItem } from "./sidebar-item";

type SidebarNavProps = {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
  showCollapseToggle?: boolean;
};

export function SidebarNav({
  collapsed,
  onToggleCollapse,
  onNavigate,
  showCollapseToggle = true
}: SidebarNavProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => getInitialOpenGroups(pathname));

  useEffect(() => {
    setOpenGroups((current) => ({ ...current, ...getInitialOpenGroups(pathname) }));
  }, [pathname]);

  function toggleGroup(groupId: string) {
    setOpenGroups((current) => ({ ...current, [groupId]: !current[groupId] }));
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex shrink-0 items-center gap-2", collapsed ? "justify-center" : "justify-between")}>
        {!collapsed && <Logo />}
        {showCollapseToggle && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-8 w-8 place-items-center rounded-lg border border-slate-200/70 bg-white/50 text-slate-500 transition-colors hover:text-slate-800 dark:border-slate-700/70 dark:bg-slate-800/50 dark:hover:text-slate-200 lg:grid"
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        )}
      </div>

      <nav className="mt-6 min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pr-0.5 scrollbar-thin">
        {sidebarNavigation.map((section, index) => {
          const content =
            section.type === "standalone" ? (
              <SidebarItem
                key={section.item.href}
                item={section.item}
                pathname={pathname}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ) : (
              <SidebarGroup
                key={section.group.id}
                group={section.group}
                pathname={pathname}
                collapsed={collapsed}
                isOpen={openGroups[section.group.id] ?? false}
                onToggle={() => toggleGroup(section.group.id)}
                onNavigate={onNavigate}
              />
            );

          if (index === 0) return content;

          return (
            <div key={section.type === "standalone" ? section.item.href : section.group.id} className="pt-1">
              {content}
            </div>
          );
        })}
      </nav>

      <div className="mt-4 shrink-0 space-y-2.5 border-t border-slate-200/60 pt-4 dark:border-slate-800/80">
        {!collapsed && (
          <>
            <div className="rounded-xl border border-slate-200/60 bg-slate-50/80 p-3 dark:border-slate-800/70 dark:bg-slate-800/40">
              <div className="flex items-center justify-between gap-2">
                <p className="section-label">Active Outlet</p>
                <RealtimeStatus label="Live" compact />
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <MapPin size={14} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-tight text-slate-800 dark:text-slate-100">Ray Cake Sudirman</p>
                  <p className="text-[11px] text-slate-500">Jakarta · Primary</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/60 bg-white/50 p-2.5 dark:border-slate-800/70 dark:bg-slate-800/40">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 text-[10px] font-bold text-white">
                RC
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">Owner</p>
                <p className="truncate text-[11px] text-slate-500">owner@raycake.test</p>
              </div>
              <User size={14} className="shrink-0 text-slate-400" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
