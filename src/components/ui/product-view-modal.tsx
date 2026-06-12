"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StockStatusBadge } from "@/components/ui/stock-status-badge";
import type { ProductListItem } from "@/types/product";
import { formatCurrency } from "@/lib/utils";

type ProductViewModalProps = {
  product: ProductListItem | null;
  onClose: () => void;
  onTransfer?: (product: ProductListItem) => void;
};

export function ProductViewModal({ product, onClose, onTransfer }: ProductViewModalProps) {
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/50 bg-white/95 shadow-float backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 w-full bg-gradient-to-br from-blue-500/10 to-cyan-400/5">
              <Image src={product.image} alt={product.name} fill className="object-cover" />
              <button
                type="button"
                onClick={onClose}
                className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl border border-white/50 bg-white/80 text-slate-600 shadow-sm backdrop-blur-md transition hover:shadow-glow-sm dark:border-slate-700/50 dark:bg-slate-800/80 dark:text-slate-300"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StockStatusBadge status={product.stockStatus} />
                  <Badge tone={product.active ? "green" : "slate"}>{product.active ? "Active" : "Hidden"}</Badge>
                </div>
                <h2 className="mt-2 text-xl font-black text-slate-900 dark:text-white">{product.name}</h2>
                <p className="text-sm text-slate-500">{product.category}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "SKU", value: product.sku },
                  { label: "Barcode", value: product.barcode },
                  { label: "Price", value: formatCurrency(product.price), highlight: true },
                  { label: "Stock", value: `${product.stock} / threshold ${product.lowStockAt}` }
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-white/40 bg-white/40 p-3 dark:border-slate-700/40 dark:bg-slate-800/40">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.label}</p>
                    <p className={`mt-1 font-bold ${item.highlight ? "text-blue-600 dark:text-blue-400" : ""}`}>{item.value}</p>
                  </div>
                ))}
              </div>

              {product.outletName && (
                <p className="text-sm text-slate-500">Outlet: <span className="font-semibold text-slate-700 dark:text-slate-200">{product.outletName}</span></p>
              )}

              <div className="flex gap-2 pt-2">
                {onTransfer && (
                  <Button onClick={() => { onTransfer(product); onClose(); }} className="flex-1">Transfer Stock</Button>
                )}
                <Button variant="secondary" onClick={onClose} className="flex-1">Close</Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
