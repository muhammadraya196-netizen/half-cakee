"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return <div className="h-10 w-10 rounded-xl bg-slate-800/50" />;
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={cn(
        "relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-white/60 bg-white/40 text-slate-500 transition-all duration-300",
        "hover:border-blue-200/50 hover:text-blue-600 hover:shadow-glow-sm",
        "dark:border-slate-700/50 dark:bg-slate-800/40 dark:hover:border-blue-500/30 dark:hover:text-blue-400"
      )}
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      </motion.div>
    </button>
  );
}
