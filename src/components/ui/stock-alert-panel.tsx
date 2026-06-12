"use client";

import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

type StockAlertItem = {
  id: string;
  name: string;
  stock: number;
  lowStockAt: number;
  outletName?: string;
};

type StockAlertPanelProps = {
  alerts: StockAlertItem[];
  title?: string;
  compact?: boolean;
};

export function StockAlertPanel({ alerts, title = "Stock Alerts", compact = false }: StockAlertPanelProps) {
  if (compact) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {alerts.slice(0, 3).map((alert) => (
          <div
            key={alert.id}
            className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-3 dark:border-amber-900/40 dark:bg-amber-950/20"
          >
            <AlertTriangle className="shrink-0 text-warning" size={18} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{alert.name}</p>
              {alert.outletName && <p className="text-xs text-slate-500">{alert.outletName}</p>}
            </div>
            <Badge tone={alert.stock <= 0 ? "red" : "amber"}>{alert.stock} left</Badge>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Card className="border-amber-100/80 bg-white/78 shadow-[0_24px_70px_rgba(245,158,11,.10)] backdrop-blur-xl dark:border-amber-900/40 dark:bg-slate-900/70">
      <CardHeader className="flex flex-row items-center gap-2">
        <AlertTriangle className="text-warning" size={20} />
        <h2 className="text-lg font-black">{title}</h2>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-sm text-slate-500">All stock levels are healthy.</p>
        ) : (
          alerts.map((alert) => (
            <motion.div
              key={alert.id}
              whileHover={{ scale: 1.01 }}
              className="flex items-center justify-between rounded-2xl border border-amber-100 bg-amber-50/80 p-3 dark:border-amber-900/40 dark:bg-amber-950/20"
            >
              <div>
                <p className="font-bold">{alert.name}</p>
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  {alert.outletName ? `${alert.outletName} · ` : ""}threshold {alert.lowStockAt}
                </p>
              </div>
              <Badge tone={alert.stock <= 0 ? "red" : "amber"}>
                {alert.stock <= 0 ? "Out of Stock" : `${alert.stock} left`}
              </Badge>
            </motion.div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
