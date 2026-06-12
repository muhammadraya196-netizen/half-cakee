"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { ProductSelect } from "@/components/ui/product-select";
import { Select } from "@/components/ui/select";
import type { StockLogItem } from "@/types/inventory";
import type { OutletOption } from "@/types/product";

export function TransferPage() {
  const searchParams = useSearchParams();
  const [outlets, setOutlets] = useState<OutletOption[]>([]);
  const [recentTransfers, setRecentTransfers] = useState<StockLogItem[]>([]);
  const initialProductId = searchParams.get("productId") ?? "";
  const [form, setForm] = useState({
    productId: initialProductId,
    fromOutletId: "",
    toOutletId: "",
    quantity: "",
    reason: ""
  });

  useEffect(() => {
    if (initialProductId) {
      setForm((prev) => ({ ...prev, productId: initialProductId }));
    }
  }, [initialProductId]);
  const [message, setMessage] = useState<{ text: string; success: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    const [outletsRes, logsRes] = await Promise.all([
      fetch("/api/outlets"),
      fetch("/api/inventory/logs?limit=8")
    ]);
    setOutlets(await outletsRes.json());
    const logs: StockLogItem[] = await logsRes.json();
    setRecentTransfers(logs.filter((l) => l.reason.toLowerCase().includes("transfer")));
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const handleTransfer = async () => {
    if (!form.productId || !form.fromOutletId || !form.toOutletId || !form.quantity) {
      setMessage({ text: "Please fill all required fields.", success: false });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/inventory/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: form.productId,
          fromOutletId: form.fromOutletId,
          toOutletId: form.toOutletId,
          quantity: Number(form.quantity),
          reason: form.reason || "Inter-outlet transfer"
        })
      });
      const result = await response.json();
      setMessage({ text: result.message, success: result.success });
      if (result.success) {
        setForm((prev) => ({ ...prev, quantity: "", reason: "" }));
        void loadData();
      }
    } catch {
      setMessage({ text: "Transfer failed.", success: false });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Transfer"
        description={`Transfer stock between outlets or from warehouse to outlet.${searchParams.get("sku") ? ` SKU: ${searchParams.get("sku")}` : ""}`}
        icon={ArrowLeftRight}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
                <ArrowLeftRight size={22} />
              </div>
              <div>
                <h2 className="text-lg font-black">New Transfer</h2>
                <p className="text-sm text-slate-500">Warehouse → Outlet or Outlet → Outlet</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <ProductSelect value={form.productId} onChange={(productId) => setForm({ ...form, productId })} />
            <Select label="From Outlet" value={form.fromOutletId} onChange={(e) => setForm({ ...form, fromOutletId: e.target.value })}>
              <option value="">Select source outlet</option>
              {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
            <Select label="To Outlet" value={form.toOutletId} onChange={(e) => setForm({ ...form, toOutletId: e.target.value })}>
              <option value="">Select destination outlet</option>
              {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
            <Input type="number" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            <Input placeholder="Reason (optional)" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />

            {message && (
              <div className={`rounded-xl p-3 text-sm font-semibold ${message.success ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" : "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-300"}`}>
                {message.text}
              </div>
            )}

            <Button onClick={handleTransfer} disabled={isSubmitting} className="w-full">
              <ArrowLeftRight size={18} /> Transfer Stock
            </Button>
          </CardContent>
        </Card>

        <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader><h2 className="text-lg font-black">Recent Transfers</h2></CardHeader>
          <CardContent className="space-y-3">
            {recentTransfers.length === 0 ? (
              <p className="text-sm text-slate-500">No transfer records yet. Create your first transfer above.</p>
            ) : (
              recentTransfers.map((log) => (
                <div key={log.id} className="rounded-2xl border border-white/70 bg-white/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                  <Badge tone="blue">Transfer</Badge>
                  <p className="mt-2 font-semibold">{log.productName}</p>
                  <p className="text-xs text-slate-500">{log.outletName} · {log.quantity} units</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
