"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-dashed border-slate-200/60 bg-white/30 p-10 text-center backdrop-blur-md dark:border-slate-700/40 dark:bg-slate-900/20"
    >
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-blue-200/40 bg-gradient-to-br from-blue-500/10 to-cyan-400/5 text-blue-500 shadow-glow-sm dark:border-blue-500/30 dark:text-blue-400">
        <Icon size={24} />
      </div>
      <p className="mt-4 text-lg font-black text-slate-900 dark:text-white">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm font-medium text-slate-500 dark:text-slate-400">{description}</p>
    </motion.div>
  );
}
