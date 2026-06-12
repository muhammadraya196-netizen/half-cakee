"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, ChevronDown, Menu, Search, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { sidebarBrand } from "@/config/sidebar";
import { Logo } from "./logo";
import { BreadcrumbNav } from "./breadcrumb-nav";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { RealtimeStatus } from "@/components/ui/realtime-status";
import { LogoutButton } from "./logout-button";

type TopbarProps = {
  onMenuClick: () => void;
};

const NOTIFICATIONS = [
  { id: "1", title: "Low stock alert", body: "Pandan Klepon Cake — 7 units left", time: "2m ago" },
  { id: "2", title: "New order", body: "RC-260606-1005 — Rp 348.000", time: "8m ago" },
  { id: "3", title: "Transfer completed", body: "Sudirman → Kemang (24 units)", time: "1h ago" }
];

const iconBtn =
  "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200/70 bg-white/60 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-800 dark:border-slate-700/70 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200";

export function Topbar({ onMenuClick }: TopbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 px-4 md:px-6 lg:px-8">
      <div className="glass-panel flex flex-col gap-4 rounded-2xl px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" className={cn(iconBtn, "xl:hidden")} onClick={onMenuClick}>
            <Menu size={18} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3 xl:hidden">
              <Logo />
            </div>
            <div className="hidden xl:block">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {sidebarBrand.outletName}
              </p>
              <h1 className="mt-0.5 text-base font-bold tracking-tight text-slate-900 dark:text-white">
                {sidebarBrand.tagline}
              </h1>
            </div>
            <div className="mt-2.5">
              <BreadcrumbNav />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button type="button" className={cn(iconBtn, "hidden sm:grid")}>
            <Search size={16} />
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
              className={cn(iconBtn, "relative")}
            >
              <Bell size={16} />
              <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-lg dark:border-slate-700/80 dark:bg-slate-900"
                >
                  <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <p className="text-sm font-bold">Notifications</p>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {NOTIFICATIONS.map((n) => (
                      <div key={n.id} className="border-b border-slate-50 px-4 py-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
                        <p className="text-sm font-semibold">{n.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                        <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">{n.time}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <ThemeToggle />
          <RealtimeStatus label="Live" />

          <span className="hidden h-10 items-center gap-1.5 rounded-xl border border-blue-200/50 bg-blue-50/70 px-3 text-xs font-semibold text-blue-700 dark:border-blue-500/25 dark:bg-blue-950/30 dark:text-blue-300 lg:inline-flex">
            <Shield size={13} />
            Owner
          </span>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
              className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white/60 px-2.5 transition-colors hover:border-slate-300 dark:border-slate-700/70 dark:bg-slate-800/50"
            >
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 text-[10px] font-bold text-white">
                RC
              </div>
              <div className="hidden text-left md:block">
                <p className="text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100">Owner</p>
                <p className="text-[10px] text-slate-500">Ray Cake POS</p>
              </div>
              <ChevronDown size={14} className={cn("text-slate-400 transition", profileOpen && "rotate-180")} />
            </button>
            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-lg dark:border-slate-700/80 dark:bg-slate-900"
                >
                  <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <p className="text-sm font-bold">Owner Session</p>
                    <p className="text-xs text-slate-500">owner@raycake.test</p>
                  </div>
                  <div className="p-2">
                    <LogoutButton />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
