"use client";

import { motion } from "framer-motion";
import { RadioTower } from "lucide-react";
import { cn } from "@/lib/utils";

export function RealtimeStatus({ label = "Live", compact = false }: { label?: string; compact?: boolean }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-600 shadow-glow-green dark:text-emerald-400",
        compact && "px-2 py-0.5"
      )}
    >
      <span className="relative flex h-2 w-2">
        <motion.span
          className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"
          animate={{ scale: [1, 2.2, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      {!compact && <RadioTower size={11} />}
      {label && <span>{label}</span>}
    </div>
  );
}
