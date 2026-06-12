"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info
};

const styles = {
  success: "border-emerald-300/50 bg-emerald-50/95 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/90 dark:text-emerald-200",
  error: "border-red-300/50 bg-red-50/95 text-red-800 dark:border-red-500/30 dark:bg-red-950/90 dark:text-red-200",
  info: "border-blue-300/50 bg-blue-50/95 text-blue-800 dark:border-blue-500/30 dark:bg-blue-950/90 dark:text-blue-200"
};

export function ToastContainer() {
  const { toasts } = useToast();

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((item) => {
          const Icon = icons[item.type];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              className={cn(
                "pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-float backdrop-blur-xl",
                styles[item.type]
              )}
            >
              <Icon size={18} />
              {item.message}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
