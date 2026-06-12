"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProductListItem } from "@/types/product";

type ProductDeleteModalProps = {
  product: ProductListItem | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ProductDeleteModal({ product, isDeleting, onClose, onConfirm }: ProductDeleteModalProps) {
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md rounded-2xl border border-red-200/50 bg-white/95 p-6 shadow-float backdrop-blur-xl dark:border-red-500/30 dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-black">Delete Product</h2>
                  <p className="text-sm text-slate-500">This action requires confirmation</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Are you sure you want to delete <span className="font-bold text-slate-900 dark:text-white">{product.name}</span>?
              This product will be removed from the catalog.
            </p>

            <div className="mt-6 flex gap-2">
              <Button variant="secondary" onClick={onClose} disabled={isDeleting} className="flex-1">Cancel</Button>
              <Button variant="danger" onClick={onConfirm} disabled={isDeleting} className="flex-1">
                {isDeleting ? <><Loader2 size={16} className="animate-spin" /> Deleting...</> : "Delete"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
