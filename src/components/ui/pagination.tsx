"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  className?: string;
};

function getVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set<number>([1, totalPages, currentPage]);
  if (currentPage > 1) pages.add(currentPage - 1);
  if (currentPage < totalPages) pages.add(currentPage + 1);
  return Array.from(pages).sort((a, b) => a - b);
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  isLoading = false,
  className
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const visiblePages = getVisiblePages(currentPage, safeTotalPages);

  const btnBase =
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-40";
  const btnIdle =
    "border-slate-200/70 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/70 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-slate-600";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-slate-200/60 bg-slate-50/50 px-4 py-3.5 dark:border-slate-800/70 dark:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{startItem}–{endItem}</span>
        {" "}of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{totalItems}</span>
        {" "}· Page{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{currentPage}</span>
        /{safeTotalPages}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1 || isLoading}
          onClick={() => onPageChange(currentPage - 1)}
          className={cn(btnBase, btnIdle, "min-w-[96px]")}
        >
          <ChevronLeft size={15} />
          Prev
        </button>

        <div className="flex items-center gap-1">
          {visiblePages.map((page, index) => {
            const prev = visiblePages[index - 1];
            const ellipsis = prev !== undefined && page - prev > 1;
            const isActive = page === currentPage;

            return (
              <div key={page} className="flex items-center gap-1">
                {ellipsis && <span className="px-1 text-slate-400">…</span>}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => onPageChange(page)}
                  className={cn(
                    btnBase,
                    "min-w-9 px-2",
                    isActive
                      ? "border-blue-500/40 bg-blue-500 text-white"
                      : btnIdle
                  )}
                >
                  {page}
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={currentPage >= safeTotalPages || isLoading}
          onClick={() => onPageChange(currentPage + 1)}
          className={cn(btnBase, btnIdle, "min-w-[96px]")}
        >
          Next
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
