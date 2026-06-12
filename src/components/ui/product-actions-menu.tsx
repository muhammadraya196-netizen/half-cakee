"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ArrowLeftRight, Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductListItem } from "@/types/product";

type ProductActionsMenuProps = {
  product: ProductListItem;
  onView?: (product: ProductListItem) => void;
  onEdit?: (product: ProductListItem) => void;
  onDelete?: (product: ProductListItem) => void;
  onTransfer?: (product: ProductListItem) => void;
};

export function ProductActionsMenu({
  product,
  onView,
  onEdit,
  onDelete,
  onTransfer
}: ProductActionsMenuProps) {
  const actions = [
    { label: "View Detail", icon: Eye, onClick: onView, tone: "default" as const },
    { label: "Edit Product", icon: Pencil, onClick: onEdit, tone: "default" as const },
    { label: "Transfer Stock", icon: ArrowLeftRight, onClick: onTransfer, tone: "default" as const },
    { label: "Delete Product", icon: Trash2, onClick: onDelete, tone: "danger" as const }
  ];

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-slate-200 hover:bg-slate-100 hover:text-slate-700 data-[state=open]:border-slate-200 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-700 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <MoreHorizontal size={17} />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-20 w-48 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 dark:border-slate-700/80 dark:bg-slate-900"
        >
          {actions.map((action) => (
            <DropdownMenu.Item
              key={action.label}
              className={cn(
                "flex cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold outline-none transition-all duration-200 hover:bg-blue-500/5 focus:bg-blue-500/5 dark:hover:bg-blue-500/10 dark:focus:bg-blue-500/10",
                action.tone === "danger" && "text-red-500 hover:bg-red-500/5 focus:bg-red-500/5 dark:text-red-400"
              )}
              onSelect={() => action.onClick?.(product)}
            >
              <action.icon size={15} />
              {action.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
