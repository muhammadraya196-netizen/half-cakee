"use client";

import Image from "next/image";
import { Package } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { ProductActionsMenu } from "@/components/ui/product-actions-menu";
import { StockStatusBadge } from "@/components/ui/stock-status-badge";
import type { PaginatedProductsResponse, ProductListItem } from "@/types/product";
import { formatCurrency } from "@/lib/utils";

type ProductTableProps = {
  data: PaginatedProductsResponse | null;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onView?: (product: ProductListItem) => void;
  onEdit?: (product: ProductListItem) => void;
  onDelete?: (product: ProductListItem) => void;
  onTransfer?: (product: ProductListItem) => void;
};

export function ProductTable({
  data,
  isLoading,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onTransfer
}: ProductTableProps) {
  const items = data?.items ?? [];

  const columns = [
    {
      key: "product",
      header: "Product",
      className: "min-w-[220px]",
      render: (product: ProductListItem) => (
        <div className="flex items-center gap-3.5">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200/70 bg-slate-100 dark:border-slate-700/70 dark:bg-slate-800">
            <Image src={product.image} alt={product.name} fill className="object-cover" sizes="44px" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900 dark:text-white">{product.name}</p>
            <p className="mt-0.5 truncate text-xs text-slate-500">{product.category}</p>
          </div>
        </div>
      )
    },
    {
      key: "sku",
      header: "SKU",
      className: "hidden md:table-cell",
      headerClassName: "hidden md:table-cell",
      render: (product: ProductListItem) => (
        <span className="font-mono text-xs font-medium text-slate-600 dark:text-slate-300">{product.sku}</span>
      )
    },
    {
      key: "barcode",
      header: "Barcode",
      className: "hidden lg:table-cell",
      headerClassName: "hidden lg:table-cell",
      render: (product: ProductListItem) => (
        <span className="font-mono text-xs text-slate-500">{product.barcode}</span>
      )
    },
    {
      key: "category",
      header: "Category",
      className: "hidden xl:table-cell",
      headerClassName: "hidden xl:table-cell",
      render: (product: ProductListItem) => (
        <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {product.category}
        </span>
      )
    },
    {
      key: "price",
      header: "Price",
      render: (product: ProductListItem) => (
        <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-100">{formatCurrency(product.price)}</span>
      )
    },
    {
      key: "stock",
      header: "Stock",
      render: (product: ProductListItem) => (
        <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">{product.stock}</span>
      )
    },
    {
      key: "status",
      header: "Status",
      render: (product: ProductListItem) => <StockStatusBadge status={product.stockStatus} />
    },
    {
      key: "actions",
      header: "",
      className: "w-14 text-right",
      headerClassName: "w-14",
      render: (product: ProductListItem) => (
        <div className="flex justify-end">
          <ProductActionsMenu
            product={product}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onTransfer={onTransfer}
          />
        </div>
      )
    }
  ];

  return (
    <div className="space-y-5">
      <DataTable
        columns={columns}
        data={items}
        isLoading={isLoading}
        getRowKey={(product) => product.id}
        emptyState={
          <EmptyState
            icon={Package}
            title="No products found"
            description="Try adjusting your search or filters, or add a new product."
          />
        }
      />

      {data && data.total > 0 && (
        <Pagination
          currentPage={data.page}
          totalPages={data.totalPages}
          totalItems={data.total}
          pageSize={data.pageSize}
          onPageChange={onPageChange}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
