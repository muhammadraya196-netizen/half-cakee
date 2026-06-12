"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Loader2, Store, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StockStatusBadge } from "@/components/ui/stock-status-badge";
import type { ProductDetail } from "@/types/product";
import { formatCurrency, formatDateTime } from "@/lib/utils";

type ProductDetailModalProps = {
  productId: string | null;
  onClose: () => void;
  onEdit?: (product: ProductDetail) => void;
  onTransfer?: (productId: string, sku: string) => void;
};

export function ProductDetailModal({ productId, onClose, onEdit, onTransfer }: ProductDetailModalProps) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    fetch(`/api/products/${productId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load product detail.");
        return res.json() as Promise<ProductDetail>;
      })
      .then(setProduct)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load product."))
      .finally(() => setIsLoading(false));
  }, [productId]);

  return (
    <AnimatePresence>
      {productId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/50 bg-white/95 shadow-float backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            {isLoading && (
              <div className="flex h-64 items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            )}

            {error && (
              <div className="p-6 text-center text-sm font-semibold text-red-600">{error}</div>
            )}

            {!isLoading && !error && product && (
              <>
                <div className="relative h-52 shrink-0 bg-gradient-to-br from-blue-500/10 to-cyan-400/5">
                  <Image src={product.image} alt={product.name} fill className="object-cover" />
                  <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl border border-white/50 bg-white/80 text-slate-600 shadow-sm backdrop-blur-md transition hover:shadow-glow-sm dark:border-slate-700/50 dark:bg-slate-800/80"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="overflow-y-auto p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <StockStatusBadge status={product.stockStatus} />
                    <Badge tone={product.active ? "green" : "slate"}>{product.active ? "Active" : "Inactive"}</Badge>
                  </div>
                  <h2 className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{product.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{product.category}</p>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      { label: "SKU", value: product.sku },
                      { label: "Barcode", value: product.barcode },
                      { label: "Price", value: formatCurrency(product.price), highlight: true },
                      { label: "Total Stock", value: String(product.stock) },
                      { label: "Threshold", value: String(product.lowStockAt) },
                      { label: "Cost", value: formatCurrency(product.cost) }
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl border border-white/40 bg-white/40 p-3 dark:border-slate-700/40 dark:bg-slate-800/40">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.label}</p>
                        <p className={`mt-1 text-sm font-bold ${item.highlight ? "text-blue-600 dark:text-blue-400" : ""}`}>{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-white/40 bg-white/30 p-4 dark:border-slate-700/40 dark:bg-slate-800/30">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description</p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{product.description}</p>
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400">
                      <Store size={14} /> Outlet Stock
                    </p>
                    <div className="space-y-2">
                      {product.outletStock.map((row) => (
                        <div key={row.outletId} className="flex items-center justify-between rounded-xl border border-white/40 bg-white/30 px-3 py-2 dark:border-slate-700/40 dark:bg-slate-800/30">
                          <span className="text-sm font-semibold">{row.outletName}</span>
                          <StockStatusBadge status={row.stock <= 0 ? "OUT_OF_STOCK" : row.stock <= row.lowStockAt ? "LOW_STOCK" : "IN_STOCK"} />
                          <span className="text-sm font-bold">{row.stock} units</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Calendar size={13} /> Created {formatDateTime(product.createdAt)}</span>
                    <span className="flex items-center gap-1"><Calendar size={13} /> Updated {formatDateTime(product.updatedAt)}</span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {onEdit && <Button variant="secondary" onClick={() => onEdit(product)}>Edit Product</Button>}
                    {onTransfer && <Button variant="secondary" onClick={() => onTransfer(product.id, product.sku)}>Transfer Stock</Button>}
                    <Button onClick={onClose} className="ml-auto">Close</Button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
