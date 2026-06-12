"use client";

import { useEffect, useState } from "react";
import { Building2, MapPin, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { KPIStatCard } from "@/components/ui/kpi-stat-card";
import { PageHeader } from "@/components/ui/page-header";
import type { OutletOption } from "@/types/product";

type ManagementModule = "outlet" | "cashier" | "customer";

const MODULE_CONFIG = {
  outlet: {
    title: "Outlet Management",
    description: "Manage bakery branches, city coverage, and operational scope.",
    icon: Building2,
    tone: "blue" as const
  },
  cashier: {
    title: "Cashier Management",
    description: "Register access, shift control, and cashier role assignments.",
    icon: ShieldCheck,
    tone: "green" as const
  },
  customer: {
    title: "Customer Management",
    description: "Customer profiles, loyalty tracking, and purchase history.",
    icon: Users,
    tone: "cyan" as const
  }
};

const MOCK_CASHIERS = [
  { name: "Nadia Rahma", outlet: "Ray Cake Sudirman", role: "Store Admin", status: "Online" },
  { name: "Rafi Pratama", outlet: "Ray Cake Kemang", role: "Cashier", status: "Online" },
  { name: "Sari Melati", outlet: "Ray Cake Bandung", role: "Cashier", status: "Offline" }
];

const MOCK_CUSTOMERS = [
  { name: "Ayu Lestari", phone: "0812-3456-7890", orders: 24, spent: 4850000 },
  { name: "Bima Putra", phone: "0813-9876-5432", orders: 18, spent: 3620000 },
  { name: "Dewi Anggraini", phone: "0815-1122-3344", orders: 31, spent: 7210000 }
];

export function ManagementPage({ module }: { module: ManagementModule }) {
  const config = MODULE_CONFIG[module];
  const Icon = config.icon;
  const [outlets, setOutlets] = useState<OutletOption[]>([]);

  useEffect(() => {
    fetch("/api/outlets").then((r) => r.json()).then(setOutlets);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title={config.title}
        description={config.description}
        icon={Icon}
        actions={<Button><Icon size={18} /> Add New</Button>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <KPIStatCard label="Total Records" value={module === "outlet" ? String(outlets.length || 3) : "3"} helper="Active entries" icon={Icon} tone={config.tone} />
        <KPIStatCard label="Active" value={module === "cashier" ? "2" : "3"} helper="Currently operational" icon={Icon} tone="green" />
        <KPIStatCard label="Synced" value="100%" helper="Ray Cake POS cloud" icon={Icon} tone="amber" />
      </div>

      <Card className="border-white/70 bg-white/80 shadow-[0_24px_70px_rgba(15,23,42,.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
        <CardHeader>
          <h2 className="text-lg font-black">
            {module === "outlet" ? "Outlet Directory" : module === "cashier" ? "Cashier Roster" : "Customer Directory"}
          </h2>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {module === "outlet" &&
            (outlets.length > 0 ? outlets : [
              { id: "1", name: "Ray Cake Sudirman", city: "Jakarta" },
              { id: "2", name: "Ray Cake Kemang", city: "Jakarta" },
              { id: "3", name: "Ray Cake Bandung", city: "Bandung" }
            ]).map((outlet, index) => (
              <div
                key={outlet.id}
                className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50"
              >
                <Badge tone={index === 0 ? "green" : "blue"}>{index === 0 ? "Primary" : "Active"}</Badge>
                <h3 className="mt-3 font-black">{outlet.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                  <MapPin size={14} /> {outlet.city}
                </p>
              </div>
            ))}

          {module === "cashier" &&
            MOCK_CASHIERS.map((cashier) => (
              <div
                key={cashier.name}
                className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50"
              >
                <Badge tone={cashier.status === "Online" ? "green" : "slate"}>{cashier.status}</Badge>
                <h3 className="mt-3 font-black">{cashier.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{cashier.outlet} · {cashier.role}</p>
              </div>
            ))}

          {module === "customer" &&
            MOCK_CUSTOMERS.map((customer) => (
              <div
                key={customer.name}
                className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50"
              >
                <Badge tone="blue">{customer.orders} orders</Badge>
                <h3 className="mt-3 font-black">{customer.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{customer.phone}</p>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
