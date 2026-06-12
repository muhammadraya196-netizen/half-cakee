"use client";

import { useEffect, useState } from "react";
import { BarChart3, Download, Printer } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ChartCard } from "@/components/ui/chart-card";
import { KPIStatCard } from "@/components/ui/kpi-stat-card";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardAnalytics } from "@/types/analytics";
import { revenueSeries } from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function ReportsPage({ mode = "reports" }: { mode?: "reports" | "closing" | "printer" | "settings" | "simple" }) {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(mode === "reports");

  useEffect(() => {
    if (mode !== "reports") return;
    fetch("/api/analytics/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setIsLoading(false));
  }, [mode]);

  if (mode === "closing") {
    return (
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <CardHeader><h2 className="text-lg font-black">Closing Harian</h2><p className="text-sm text-slate-500 dark:text-slate-400">Daily sales recap, cash reconciliation, approval workflow, and printable report.</p></CardHeader>
          <CardContent className="space-y-4">
            {["Cash counted", "QRIS settled", "Debit batch", "Difference detection"].map((item, index) => (
              <div key={item} className="flex justify-between rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
                <span className="font-bold">{item}</span>
                <strong>{index === 3 ? "Rp0" : formatCurrency([1840000, 3920000, 2260000][index] || 0)}</strong>
              </div>
            ))}
            <Button className="w-full"><Printer size={18} /> Print Closing Report</Button>
          </CardContent>
        </Card>
        <Card className="border-emerald-100 bg-emerald-50/80 shadow-[0_24px_70px_rgba(16,185,129,.12)] backdrop-blur-xl dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <CardHeader><h2 className="text-lg font-black">Approval</h2></CardHeader>
          <CardContent>
            <div className="rounded-2xl border border-emerald-100 bg-white/60 p-5 dark:border-emerald-900/40 dark:bg-slate-900/50">
              <p className="font-black text-emerald-700 dark:text-emerald-300">Ready for owner approval</p>
              <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">All payment channels reconciled with no cash difference.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mode === "printer") {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {["Kitchen Printer", "Receipt Printer", "Bluetooth Printer", "USB Backup"].map((printer, index) => (
          <Card key={printer} className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
            <CardContent>
              <Printer className="text-primary" />
              <h3 className="mt-4 font-black">{printer}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{["LAN 192.168.1.40", "WiFi online", "Paired", "Standby"][index]}</p>
              <Button className="mt-4 w-full" variant="secondary">Test Print</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (mode === "settings") {
    return (
      <div className="grid gap-4 xl:grid-cols-3">
        {["Store Profile", "Tax Settings", "Receipt Settings", "Theme Settings", "User Management", "Role Permissions", "Payment Gateway", "Outlet Settings"].map((item) => (
          <Card key={item} className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
            <CardContent>
              <h3 className="font-black">{item}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Configure {item.toLowerCase()} for Ray Cake POS.</p>
              <Button className="mt-4" variant="secondary">Open</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const kpi = data?.kpi;
  const chartData = data?.revenueChart ?? revenueSeries;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reporting & Analytics"
        description="Daily, weekly, monthly, product, outlet, inventory, and payment reports."
        icon={BarChart3}
        actions={<Button><Download size={18} /> Export Report</Button>}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          [
            { label: "Total Revenue", value: formatCurrency(kpi?.totalRevenue ?? 0), helper: "Paid transactions", icon: BarChart3, tone: "blue" as const },
            { label: "Total Orders", value: formatNumber(kpi?.totalOrders ?? 0), helper: "All outlets", icon: BarChart3, tone: "green" as const },
            { label: "Total Sales", value: formatNumber(kpi?.totalSales ?? 0), helper: "Units sold", icon: BarChart3, tone: "cyan" as const },
            { label: "Low Stock", value: formatNumber(kpi?.lowStockProducts ?? 0), helper: "Inventory alerts", icon: BarChart3, tone: "amber" as const }
          ].map((item, index) => <KPIStatCard key={item.label} {...item} delay={index * 0.06} />)
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Revenue Report" description="Weekly revenue performance">
          <div className="h-80">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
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

        <ChartCard title="Top Products Report" description="Best selling products by revenue">
          <div className="h-80">
            {isLoading ? <Skeleton className="h-full w-full rounded-xl" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.topSellingProducts ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
