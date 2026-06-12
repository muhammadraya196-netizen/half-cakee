"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileSpreadsheet, Package, Plus, RotateCcw, Upload } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/ui/page-container";
import { SearchInput } from "@/components/ui/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FilterChips } from "@/components/ui/filter-chips";
import { useDebounce } from "@/hooks/use-debounce";
import { useToast } from "@/hooks/use-toast";
import type { ProductEditFormValues } from "@/lib/validations/product";
import type {
  CategoryOption,
  OutletOption,
  PaginatedProductsResponse,
  ProductDetail,
  ProductListItem,
  ProductMutationResult,
  ProductSort,
  StockStatus
} from "@/types/product";
import { ProductTable } from "./product-table";
import { ProductDetailModal } from "./product-detail-modal";
import { ProductEditModal } from "./product-edit-modal";
import { ProductDeleteModal } from "./product-delete-modal";

const DEFAULT_PAGE_SIZE = 10;

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "latest", label: "Latest" },
  { value: "oldest", label: "Oldest" },
  { value: "highest_stock", label: "Highest Stock" },
  { value: "lowest_stock", label: "Lowest Stock" },
  { value: "highest_price", label: "Highest Price" },
  { value: "lowest_price", label: "Lowest Price" }
];

type ProductFilters = {
  search: string;
  categoryId: string;
  stockStatus: StockStatus | "";
  outletId: string;
  minPrice: string;
  maxPrice: string;
  sort: ProductSort;
};

function buildProductsUrl(page: number, filters: ProductFilters) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(DEFAULT_PAGE_SIZE),
    search: filters.search,
    sort: filters.sort
  });
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.stockStatus) params.set("stockStatus", filters.stockStatus);
  if (filters.outletId) params.set("outletId", filters.outletId);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  return `/api/products?${params.toString()}`;
}

export function ProductsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryId, setCategoryId] = useState("");
  const [stockStatus, setStockStatus] = useState<StockStatus | "">("");
  const [outletId, setOutletId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<ProductSort>("latest");

  const [viewProductId, setViewProductId] = useState<string | null>(null);
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<ProductListItem | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const filters: ProductFilters = useMemo(
    () => ({ search: debouncedSearch, categoryId, stockStatus, outletId, minPrice, maxPrice, sort }),
    [debouncedSearch, categoryId, stockStatus, outletId, minPrice, maxPrice, sort]
  );

  const productsQueryKey = ["products", currentPage, filters] as const;

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, categoryId, stockStatus, outletId, minPrice, maxPrice, sort]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      return res.json() as Promise<CategoryOption[]>;
    }
  });

  const { data: outlets = [] } = useQuery({
    queryKey: ["outlets"],
    queryFn: async () => {
      const res = await fetch("/api/outlets");
      return res.json() as Promise<OutletOption[]>;
    }
  });

  const { data, isLoading, error } = useQuery({
    queryKey: productsQueryKey,
    queryFn: async () => {
      const res = await fetch(buildProductsUrl(currentPage, filters));
      if (!res.ok) throw new Error("Failed to load products.");
      return res.json() as Promise<PaginatedProductsResponse>;
    },
    placeholderData: (previous) => previous
  });

  useEffect(() => {
    if (data && currentPage > data.totalPages && data.totalPages > 0) {
      setCurrentPage(data.totalPages);
    }
  }, [data, currentPage]);

  const updateMutation = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: ProductEditFormValues }) => {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const result = (await res.json()) as ProductMutationResult;
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to update product.");
      }
      return result;
    },
    onSuccess: (result) => {
      success(result.message);
      setEditProductId(null);
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err) => {
      toastError(err instanceof Error ? err.message : "Failed to update product.");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const result = (await res.json()) as ProductMutationResult;
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete product.");
      }
      return result;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["products"] });
      const snapshots = queryClient.getQueriesData<PaginatedProductsResponse>({ queryKey: ["products"] });

      queryClient.setQueriesData<PaginatedProductsResponse>({ queryKey: ["products"] }, (old) => {
        if (!old) return old;
        const items = old.items.filter((item) => item.id !== id);
        const total = Math.max(0, old.total - 1);
        const totalPages = Math.max(1, Math.ceil(total / old.pageSize));
        return { ...old, items, total, totalPages };
      });

      return { snapshots };
    },
    onSuccess: (result) => {
      success(result.message);
      setDeleteProduct(null);
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err, _id, context) => {
      context?.snapshots.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toastError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  });

  const resetFilters = () => {
    setSearch("");
    setCategoryId("");
    setStockStatus("");
    setOutletId("");
    setMinPrice("");
    setMaxPrice("");
    setSort("latest");
    setCurrentPage(1);
  };

  const handleTransfer = (product: ProductListItem) => {
    router.push(`/inventory/transfer?productId=${product.id}&sku=${product.sku}`);
  };

  const handleTransferFromDetail = (productId: string, sku: string) => {
    setViewProductId(null);
    router.push(`/inventory/transfer?productId=${productId}&sku=${sku}`);
  };

  const handleEditFromDetail = (product: ProductDetail) => {
    setViewProductId(null);
    setEditProductId(product.id);
  };

  const activeChips = [
    categoryId && { key: "categoryId", label: "Category", value: categories.find((c) => c.id === categoryId)?.name ?? categoryId },
    stockStatus && { key: "stockStatus", label: "Status", value: stockStatus.replace(/_/g, " ") },
    outletId && { key: "outletId", label: "Outlet", value: outlets.find((o) => o.id === outletId)?.name ?? outletId },
    minPrice && { key: "minPrice", label: "Min", value: `Rp ${minPrice}` },
    maxPrice && { key: "maxPrice", label: "Max", value: `Rp ${maxPrice}` },
    sort !== "latest" && { key: "sort", label: "Sort", value: SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort }
  ].filter(Boolean) as Array<{ key: string; label: string; value: string }>;

  const removeFilter = (key: string) => {
    const map: Record<string, () => void> = {
      categoryId: () => setCategoryId(""),
      stockStatus: () => setStockStatus(""),
      outletId: () => setOutletId(""),
      minPrice: () => setMinPrice(""),
      maxPrice: () => setMaxPrice(""),
      sort: () => setSort("latest")
    };
    map[key]?.();
  };

  const hasActiveFilters = activeChips.length > 0;

  return (
    <PageContainer>
      <PageHeader
        title="Product Management"
        description="Enterprise product catalog with search, filters, sorting, and stock monitoring."
        icon={Package}
        actions={
          <>
            <Button variant="secondary" className="h-10"><Upload size={16} /> Import Excel</Button>
            <Button variant="secondary" className="h-10"><Download size={16} /> Export</Button>
            <Button className="h-10"><Plus size={16} /> Add Product</Button>
          </>
        }
      />

      <Card>
        <CardHeader className="space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="w-full max-w-xl">
              <p className="section-label mb-2">Search</p>
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, SKU, barcode, or category..."
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
              <Badge tone="blue">{data?.total ?? 0} products</Badge>
              <Badge tone="slate">{data?.totalPages ?? 0} pages</Badge>
              <Button variant="secondary" className="h-10"><FileSpreadsheet size={16} /> Bulk Action</Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="section-label">Filters</p>
              <Button variant="ghost" onClick={resetFilters} className="h-9 self-start sm:self-auto">
                <RotateCcw size={15} /> Reset Filters
              </Button>
            </div>

            <div className="dashboard-surface grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </Select>

              <Select label="Stock Status" value={stockStatus} onChange={(e) => setStockStatus(e.target.value as StockStatus | "")}>
                <option value="">All Status</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </Select>

              <Select label="Outlet" value={outletId} onChange={(e) => setOutletId(e.target.value)}>
                <option value="">All Outlets</option>
                {outlets.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>{outlet.name}</option>
                ))}
              </Select>

              <Select label="Sort By" value={sort} onChange={(e) => setSort(e.target.value as ProductSort)}>
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </Select>

              <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                <label className="section-label">Min Price</label>
                <Input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                <label className="section-label">Max Price</label>
                <Input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="No limit"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <FilterChips chips={activeChips} onRemove={removeFilter} onReset={resetFilters} />
            )}
          </div>
        </CardHeader>

        <CardContent className="border-t border-slate-200/60 pt-0 dark:border-slate-800/70">
          {error ? (
            <div className="mt-5 rounded-xl border border-red-200/70 bg-red-50/80 p-4 text-sm font-medium text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
              {error instanceof Error ? error.message : "Failed to load products."}
            </div>
          ) : (
            <div className="pt-5">
              <ProductTable
                data={data ?? null}
                isLoading={isLoading}
                onPageChange={setCurrentPage}
                onView={(p) => setViewProductId(p.id)}
                onEdit={(p) => setEditProductId(p.id)}
                onDelete={setDeleteProduct}
                onTransfer={handleTransfer}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <ProductDetailModal
        productId={viewProductId}
        onClose={() => setViewProductId(null)}
        onEdit={handleEditFromDetail}
        onTransfer={handleTransferFromDetail}
      />

      <ProductEditModal
        productId={editProductId}
        categories={categories}
        isSubmitting={updateMutation.isPending}
        onClose={() => setEditProductId(null)}
        onSubmit={(id, values) => updateMutation.mutate({ id, values })}
      />

      <ProductDeleteModal
        product={deleteProduct}
        isDeleting={deleteMutation.isPending}
        onClose={() => setDeleteProduct(null)}
        onConfirm={() => deleteProduct && deleteMutation.mutate(deleteProduct.id)}
      />
    </PageContainer>
  );
}
