"use client";

import { useEffect, useState } from "react";
import { Clock, ShoppingCart, TrendingUp, Users, Wallet } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { KPIStatCard } from "@/components/ui/kpi-stat-card";
import { ChartCard } from "@/components/ui/chart-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardAnalytics } from "@/types/analytics";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function AnalyticsPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setIsLoading(false));
  }, []);

  const kpi = data?.kpi;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black">Business Analytics</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Revenue, sales volume, and product performance insights.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          [
            { label: "Total Revenue", value: formatCurrency(kpi?.totalRevenue ?? 0), helper: "All outlets", icon: Wallet, tone: "blue" as const },
            { label: "Total Sales", value: formatNumber(kpi?.totalSales ?? 0), helper: "Units sold", icon: ShoppingCart, tone: "green" as const },
            { label: "Total Orders", value: formatNumber(kpi?.totalOrders ?? 0), helper: "Transactions", icon: Users, tone: "cyan" as const },
            { label: "Low Stock Items", value: formatNumber(kpi?.lowStockProducts ?? 0), helper: "Inventory alerts", icon: Clock, tone: "amber" as const }
          ].map((item, index) => <KPIStatCard key={item.label} {...item} delay={index * 0.06} />)
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Revenue Trend" description="Weekly revenue performance">
          <div className="h-96">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.revenueChart ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" />
                  <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Area dataKey="revenue" stroke="#2563EB" fill="#dbeafe" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
                <TrendingUp size={22} />
              </div>
              <div>
                <h2 className="text-lg font-black">Top Selling Products</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Revenue by product</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-96">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.topSellingProducts ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
