"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { AlertTriangle, Receipt, ShoppingCart, TrendingUp, Wallet } from "lucide-react";
import { StockAlertPanel } from "@/components/ui/stock-alert-panel";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ChartCard } from "@/components/ui/chart-card";
import { KPIStatCard } from "@/components/ui/kpi-stat-card";
import { RealtimeStatus } from "@/components/ui/realtime-status";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardAnalytics } from "@/types/analytics";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useRealtime } from "@/hooks/use-realtime";

export function DashboardPage() {
  const { connected } = useRealtime("transaction");
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/analytics/dashboard")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load dashboard.");
        return res.json() as Promise<DashboardAnalytics>;
      })
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Error loading dashboard."))
      .finally(() => setIsLoading(false));
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/80 p-6 text-sm font-semibold text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
        {error}
      </div>
    );
  }

  const kpi = data?.kpi;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3"><RealtimeStatus label="Enterprise dashboard" /></div>
          <h2 className="text-3xl font-black tracking-normal text-slate-950 dark:text-white md:text-4xl">
            Ray Cake Command Center
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-slate-500 dark:text-slate-400">
            Total sales, revenue, orders, low-stock alerts, and top-selling products in one workspace.
          </p>
        </div>
        <div className="rounded-2xl border border-white/70 bg-white/70 px-4 py-3 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-black uppercase tracking-wide text-slate-400">Total Revenue</p>
          {isLoading ? (
            <Skeleton className="mt-1 h-7 w-32" />
          ) : (
            <motion.p
              key={kpi?.totalRevenue}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-black text-primary"
            >
              {formatCurrency(kpi?.totalRevenue ?? 0)}
            </motion.p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          [
            { label: "Total Revenue", value: formatCurrency(kpi?.totalRevenue ?? 0), helper: "Paid transactions", icon: Wallet, tone: "blue" as const },
            { label: "Total Orders", value: formatNumber(kpi?.totalOrders ?? 0), helper: "All outlets", icon: Receipt, tone: "green" as const },
            { label: "Total Sales", value: formatNumber(kpi?.totalSales ?? 0), helper: "Units sold", icon: ShoppingCart, tone: "cyan" as const },
            { label: "Low Stock Products", value: formatNumber(kpi?.lowStockProducts ?? 0), helper: "Needs attention", icon: AlertTriangle, tone: "amber" as const }
          ].map((item, index) => <KPIStatCard key={item.label} {...item} delay={index * 0.06} />)
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Revenue Chart" description="Daily revenue trend" badge={connected ? "Live" : "Cached"}>
          <div className="h-80">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.revenueChart ?? []}>
                  <defs>
                    <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.45} />
                      <stop offset="50%" stopColor="#22D3EE" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="revenueStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{ borderRadius: 12, border: "1px solid rgba(59,130,246,0.2)", background: "rgba(15,23,42,0.9)", color: "#e2e8f0" }}
                  />
                  <Area dataKey="revenue" stroke="url(#revenueStroke)" fill="url(#revenue)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard title="Sales Chart" description="Daily order volume">
          <div className="h-80">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.salesChart ?? []}>
                  <defs>
                    <linearGradient id="salesStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(16,185,129,0.2)", background: "rgba(15,23,42,0.9)", color: "#e2e8f0" }} />
                  <Line dataKey="sales" stroke="url(#salesStroke)" strokeWidth={2.5} dot={{ r: 3, fill: "#10B981" }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard title="Top Selling Products" description="Best performers by quantity">
          <div className="h-72">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.topSellingProducts ?? []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#2563EB" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <Card className="border-white/70 bg-white/78 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader className="flex flex-row items-center gap-2">
            <TrendingUp className="text-primary" size={20} />
            <h2 className="text-lg font-black">Top Products Detail</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.topSellingProducts ?? []).map((product) => (
              <motion.div key={product.id} whileHover={{ x: 4 }} className="flex items-center justify-between rounded-2xl border border-white/70 bg-gradient-to-r from-white to-blue-50/50 p-3 shadow-sm dark:border-slate-700 dark:from-slate-900 dark:to-slate-800/50">
                <div>
                  <p className="font-bold">{product.name}</p>
                  <p className="text-xs text-slate-500">{product.sku} · {product.quantity} sold</p>
                </div>
                <p className="font-black">{formatCurrency(product.revenue)}</p>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {isLoading ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : (
          <StockAlertPanel alerts={data?.lowStockAlerts ?? []} />
        )}
      </div>
    </div>
  );
}
