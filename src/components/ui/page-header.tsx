import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  className?: string;
};

export function PageHeader({ title, description, icon: Icon, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "glass-panel flex flex-col gap-5 rounded-2xl px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6",
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        {Icon && (
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200/70 bg-slate-50/80 text-blue-600 dark:border-slate-700/70 dark:bg-slate-800/60 dark:text-blue-400">
            <Icon size={20} />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white md:text-2xl">{title}</h2>
          {description && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 md:justify-end">{actions}</div>
      )}
    </div>
  );
}
