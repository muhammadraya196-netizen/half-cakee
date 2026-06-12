"use client";

import { motion } from "framer-motion";
import { stockStatusLabel } from "@/lib/stock";
import { cn } from "@/lib/utils";
import type { StockStatus } from "@/types/product";

const statusStyles: Record<StockStatus, string> = {
  IN_STOCK: "border-emerald-300/50 bg-emerald-50/80 text-emerald-700 shadow-glow-green dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-300",
  LOW_STOCK: "border-amber-300/50 bg-amber-50/80 text-amber-700 shadow-glow-amber dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-300",
  OUT_OF_STOCK: "border-red-300/50 bg-red-50/80 text-red-700 shadow-glow-red dark:border-red-500/30 dark:bg-red-950/30 dark:text-red-300"
};

export function StockStatusBadge({ status }: { status: StockStatus }) {
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold transition-all duration-300",
        statusStyles[status]
      )}
    >
      {stockStatusLabel(status)}
    </motion.span>
  );
}
