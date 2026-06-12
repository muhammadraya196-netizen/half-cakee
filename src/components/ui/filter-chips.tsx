"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type FilterChip = {
  key: string;
  label: string;
  value: string;
};

type FilterChipsProps = {
  chips: FilterChip[];
  onRemove: (key: string) => void;
  onReset?: () => void;
  className?: string;
};

export function FilterChips({ chips, onRemove, onReset, className }: FilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200/60 bg-slate-50/60 px-3 py-2.5 dark:border-slate-800/70 dark:bg-slate-800/30", className)}>
      <span className="section-label mr-1">Active</span>
      <AnimatePresence mode="popLayout">
        {chips.map((chip) => (
          <motion.button
            key={chip.key}
            layout
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            type="button"
            onClick={() => onRemove(chip.key)}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/60 bg-white px-3 py-1 text-xs font-medium text-blue-700 transition-colors hover:border-blue-300 dark:border-blue-500/30 dark:bg-slate-900 dark:text-blue-300"
          >
            <span className="text-slate-400">{chip.label}:</span> {chip.value}
            <X size={12} />
          </motion.button>
        ))}
      </AnimatePresence>
      {onReset && chips.length > 1 && (
        <button
          type="button"
          onClick={onReset}
          className="ml-1 text-xs font-medium text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-300"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
