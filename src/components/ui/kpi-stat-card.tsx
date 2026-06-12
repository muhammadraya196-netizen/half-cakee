"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type KPIStatCardProps = {
  label: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  tone?: "blue" | "cyan" | "green" | "amber" | "red" | "indigo";
  delay?: number;
};

const tones = {
  blue: { gradient: "from-blue-500/12 to-cyan-400/6", icon: "text-blue-600 dark:text-blue-400", border: "border-blue-200/30 dark:border-blue-500/20" },
  cyan: { gradient: "from-cyan-400/12 to-blue-400/6", icon: "text-cyan-600 dark:text-cyan-400", border: "border-cyan-200/30 dark:border-cyan-500/20" },
  green: { gradient: "from-emerald-400/12 to-cyan-400/6", icon: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-200/30 dark:border-emerald-500/20" },
  amber: { gradient: "from-amber-400/12 to-orange-400/6", icon: "text-amber-600 dark:text-amber-400", border: "border-amber-200/30 dark:border-amber-500/20" },
  red: { gradient: "from-red-400/12 to-rose-400/6", icon: "text-red-600 dark:text-red-400", border: "border-red-200/30 dark:border-red-500/20" },
  indigo: { gradient: "from-indigo-400/12 to-blue-500/6", icon: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-200/30 dark:border-indigo-500/20" }
};

export function KPIStatCard({ label, value, helper, icon: Icon, tone = "blue", delay = 0 }: KPIStatCardProps) {
  const t = tones[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-white/50 p-5 shadow-glass backdrop-blur-xl transition-all duration-300 hover:shadow-glow-sm dark:bg-slate-900/50",
        t.border
      )}
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-80", t.gradient)} />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{value}</p>
          {helper && <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">{helper}</p>}
        </div>
        <div className={cn("grid h-11 w-11 place-items-center rounded-xl border border-white/50 bg-white/60 shadow-sm backdrop-blur-md transition-all duration-300 group-hover:shadow-glow-sm dark:border-slate-700/50 dark:bg-slate-800/60", t.icon)}>
          <Icon size={20} />
        </div>
      </div>
    </motion.div>
  );
}
