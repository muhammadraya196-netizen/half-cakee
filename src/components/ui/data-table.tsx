"use client";

import { cn } from "@/lib/utils";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  headerClassName?: string;
  render: (row: T) => React.ReactNode;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  data: T[];
  isLoading?: boolean;
  skeletonRows?: number;
  emptyState?: React.ReactNode;
  getRowKey: (row: T) => string;
  minWidth?: string;
};

function TableSkeleton({ columns, rows }: { columns: number; rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columns }).map((__, colIndex) => (
            <td key={colIndex} className="px-5 py-5">
              <div className="h-4 animate-shimmer rounded-md bg-gradient-to-r from-slate-100 via-slate-200/80 to-slate-100 bg-[length:200%_100%] dark:from-slate-800 dark:via-slate-700/80 dark:to-slate-800" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function DataTable<T>({
  columns,
  data,
  isLoading = false,
  skeletonRows = 10,
  emptyState,
  getRowKey,
  minWidth = "960px"
}: DataTableProps<T>) {
  const showEmpty = !isLoading && data.length === 0;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/50 dark:border-slate-800/70 dark:bg-slate-900/30">
      <div className="relative overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth }}>
          <thead className="sticky top-0 z-10 border-b border-slate-200/70 bg-slate-50/95 text-left dark:border-slate-800/70 dark:bg-slate-900/95">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    "px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500",
                    column.headerClassName,
                    column.className
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {isLoading && <TableSkeleton columns={columns.length} rows={skeletonRows} />}
            {!isLoading &&
              data.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="group transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn("px-5 py-4 align-middle", column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {showEmpty && <div className="p-8">{emptyState}</div>}
    </div>
  );
}
