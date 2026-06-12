"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Store } from "lucide-react";
import { StockAlertPanel } from "@/components/ui/stock-alert-panel";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { StockStatusBadge } from "@/components/ui/stock-status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import type { OutletStockItem, PaginatedOutletStockResponse, StockAlert } from "@/types/inventory";
import type { OutletOption } from "@/types/product";
import { formatCurrency } from "@/lib/utils";

export function OutletStockPage() {
  const [search, setSearch] = useState("");
  const [outletId, setOutletId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<PaginatedOutletStockResponse | null>(null);
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [outlets, setOutlets] = useState<OutletOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    fetch("/api/outlets").then((r) => r.json()).then(setOutlets);
    fetch("/api/inventory/alerts").then((r) => r.json()).then(setAlerts);
  }, []);

  const fetchStock = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: "10",
        search: debouncedSearch
      });
      if (outletId) params.set("outletId", outletId);

      const response = await fetch(`/api/inventory?${params}`);
      if (!response.ok) throw new Error("Failed to load outlet stock.");
      setData(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data.");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearch, outletId]);

  useEffect(() => { setCurrentPage(1); }, [debouncedSearch, outletId]);
  useEffect(() => { void fetchStock(); }, [fetchStock]);

  const columns = [
    {
      key: "product",
      header: "Product",
      render: (row: OutletStockItem) => (
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-lg">
            <Image src={row.image} alt={row.productName} fill className="object-cover" />
          </div>
          <div>
            <p className="font-bold">{row.productName}</p>
            <p className="text-xs text-slate-500">{row.sku}</p>
          </div>
        </div>
      )
    },
    { key: "outlet", header: "Outlet", render: (row: OutletStockItem) => row.outletName },
    { key: "category", header: "Category", render: (row: OutletStockItem) => row.category },
    { key: "stock", header: "Stock", render: (row: OutletStockItem) => <span className="font-bold">{row.stock}</span> },
    { key: "status", header: "Status", render: (row: OutletStockItem) => <StockStatusBadge status={row.stockStatus} /> },
    { key: "price", header: "Price", render: (row: OutletStockItem) => formatCurrency(row.price) }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Outlet Stock Monitoring"
        description="Per-outlet stock levels with low-stock and out-of-stock alerts."
        icon={Store}
      />

      <StockAlertPanel
        compact
        alerts={alerts.map((a) => ({
          id: a.id,
          name: a.productName,
          stock: a.stock,
          lowStockAt: a.lowStockAt,
          outletName: a.outletName
        }))}
      />

      <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
        <CardHeader className="grid gap-3 md:grid-cols-2">
          <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product or SKU..." />
          <Select value={outletId} onChange={(e) => setOutletId(e.target.value)}>
            <option value="">All Outlets</option>
            {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50/80 p-4 text-sm font-semibold text-red-600">{error}</div>
          ) : (
            <>
              <DataTable
                columns={columns}
                data={data?.items ?? []}
                isLoading={isLoading}
                getRowKey={(row) => row.id}
                emptyState={<EmptyState icon={Store} title="No stock records" description="Adjust filters to see outlet inventory." />}
              />
              {data && data.total > 0 && (
                <Pagination
                  currentPage={data.page}
                  totalPages={data.totalPages}
                  totalItems={data.total}
                  pageSize={data.pageSize}
                  onPageChange={setCurrentPage}
                  isLoading={isLoading}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
