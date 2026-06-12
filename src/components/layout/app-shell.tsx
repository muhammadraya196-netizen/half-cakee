"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";
import { SidebarNav } from "./sidebar/sidebar-nav";
import { Topbar } from "./topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login") {
    return <div className="min-h-screen bg-[#0b1120]">{children}</div>;
  }

  const sidebarWidth = collapsed ? 76 : 260;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4f6fb] text-slate-950 dark:bg-[#0b1120] dark:text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-mesh-light dark:bg-mesh-dark" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-radial from-blue-500/3 via-transparent to-transparent dark:from-blue-500/5" />

      <motion.aside
        className={cn(
          "fixed z-40 hidden flex-col overflow-hidden rounded-2xl border border-slate-200/70 shadow-sm backdrop-blur-2xl dark:border-slate-800/80 xl:flex",
          "left-4 top-4 bottom-4"
        )}
        style={{ width: sidebarWidth }}
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex h-full flex-col bg-white/70 px-3 py-4 dark:bg-slate-900/80">
          <SidebarNav collapsed={collapsed} onToggleCollapse={() => setCollapsed((v) => !v)} />
        </div>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              className="absolute left-0 top-0 flex h-full w-[min(300px,88vw)] flex-col overflow-hidden border-r border-slate-200/70 bg-white/95 shadow-lg backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/95"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-full flex-col px-4 py-5">
                <SidebarNav
                  collapsed={false}
                  onToggleCollapse={() => setMobileOpen(false)}
                  onNavigate={() => setMobileOpen(false)}
                  showCollapseToggle={false}
                />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative">
        <div className={cn("transition-[padding] duration-300", collapsed ? "xl:pl-[calc(76px+2rem)]" : "xl:pl-[calc(260px+2rem)]")}>
          <Topbar onMenuClick={() => setMobileOpen(true)} />
          <div className="px-4 pb-10 pt-2 md:px-6 lg:px-8">
            <PageTransition>{children}</PageTransition>
          </div>
        </div>
      </main>
    </div>
  );
}
