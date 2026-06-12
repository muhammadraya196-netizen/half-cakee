"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, PackageCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { ProductSelect } from "@/components/ui/product-select";
import { Select } from "@/components/ui/select";
import { KPIStatCard } from "@/components/ui/kpi-stat-card";
import type { InventorySummary, StockLogItem } from "@/types/inventory";
import type { OutletOption } from "@/types/product";
import { formatCurrency } from "@/lib/utils";

export function WarehousePage() {
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [logs, setLogs] = useState<StockLogItem[]>([]);
  const [outlets, setOutlets] = useState<OutletOption[]>([]);
  const [showModal, setShowModal] = useState<"IN" | "OUT" | null>(null);
  const [form, setForm] = useState({ productId: "", outletId: "", quantity: "", reason: "" });
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    const [summaryRes, logsRes, outletsRes] = await Promise.all([
      fetch("/api/inventory?view=summary"),
      fetch("/api/inventory/logs?limit=10"),
      fetch("/api/outlets")
    ]);
    setSummary(await summaryRes.json());
    setLogs(await logsRes.json());
    setOutlets(await outletsRes.json());
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const chartData = logs.slice(0, 6).map((log) => ({
    name: log.productName.split(" ").slice(0, 2).join(" "),
    qty: log.quantity
  }));

  const handleStockMovement = async () => {
    if (!showModal || !form.productId || !form.outletId || !form.quantity) return;
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/inventory/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: form.productId,
          outletId: form.outletId,
          quantity: Number(form.quantity),
          reason: form.reason || `Manual stock ${showModal === "IN" ? "in" : "out"}`,
          type: showModal
        })
      });
      const result = await response.json();
      setMessage(result.message);
      if (result.success) {
        setShowModal(null);
        setForm({ productId: "", outletId: "", quantity: "", reason: "" });
        void loadData();
      }
    } catch {
      setMessage("Failed to process stock movement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse Management"
        description="Stock in, stock out, movement history, and warehouse analytics."
        icon={PackageCheck}
      />

      {message && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-4 text-sm font-semibold text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-300">
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KPIStatCard label="Stock Valuation" value={formatCurrency(summary?.totalValuation ?? 0)} helper="Total inventory value" icon={PackageCheck} tone="blue" />
        <KPIStatCard label="Low Stock SKU" value={String(summary?.lowStockCount ?? 0)} helper="Needs replenishment" icon={AlertTriangle} tone="amber" />
        <KPIStatCard label="Out of Stock" value={String(summary?.outOfStockCount ?? 0)} helper="Critical alerts" icon={AlertTriangle} tone="red" />
        <KPIStatCard label="Today Movement" value={`${summary?.todayMovement ?? 0} units`} helper="Stock in + out" icon={ArrowDownToLine} tone="green" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <h2 className="text-lg font-black">Stock Analytics</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Recent stock movement volume.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setShowModal("IN")}><ArrowUpFromLine size={18} /> Stock In</Button>
              <Button variant="secondary" onClick={() => setShowModal("OUT")}><ArrowDownToLine size={18} /> Stock Out</Button>
            </div>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.length > 0 ? chartData : [{ name: "No data", qty: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <Tooltip />
                <Bar dataKey="qty" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader><h2 className="text-lg font-black">Stock History</h2></CardHeader>
          <CardContent className="max-h-80 space-y-3 overflow-y-auto">
            {logs.map((log) => (
              <div key={log.id} className="rounded-2xl border border-white/70 bg-white/70 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
                <Badge tone={log.type === "OUT" ? "red" : log.type === "IN" ? "green" : "amber"}>{log.type}</Badge>
                <p className="mt-2 font-semibold">{log.productName}</p>
                <p className="text-xs text-slate-500">{log.outletName} · {log.quantity} units · {log.reason}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <Card className="w-full max-w-md border-white/70 bg-white/95 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">
            <CardHeader>
              <h2 className="text-lg font-black">{showModal === "IN" ? "Stock In" : "Stock Out"}</h2>
            </CardHeader>
            <CardContent className="space-y-3">
              <ProductSelect value={form.productId} onChange={(productId) => setForm({ ...form, productId })} />
              <Select value={form.outletId} onChange={(e) => setForm({ ...form, outletId: e.target.value })}>
                <option value="">Select Outlet</option>
                {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </Select>
              <Input type="number" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              <Input placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
              <div className="flex gap-2 pt-2">
                <Button onClick={handleStockMovement} disabled={isSubmitting}>Confirm</Button>
                <Button variant="secondary" onClick={() => setShowModal(null)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
