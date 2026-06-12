"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";
import { getBreadcrumbs } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type BreadcrumbNavProps = {
  className?: string;
};

export function BreadcrumbNav({ className }: BreadcrumbNavProps) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap items-center gap-1.5 text-sm", className)}>
      <Link
        href="/"
        className="grid h-7 w-7 place-items-center rounded-lg border border-slate-200/70 bg-white/60 text-slate-400 transition-colors hover:text-blue-600 dark:border-slate-700/70 dark:bg-slate-800/50 dark:hover:text-blue-400"
      >
        <Home size={13} />
      </Link>

      {breadcrumbs.map((crumb, index) => {
        const isLast = index === breadcrumbs.length - 1;
        return (
          <div key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
            <ChevronRight size={12} className="text-slate-300 dark:text-slate-600" />
            {crumb.href && !isLast ? (
              <Link
                href={crumb.href}
                className="font-medium text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="font-semibold text-slate-700 dark:text-slate-200">{crumb.label}</span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
