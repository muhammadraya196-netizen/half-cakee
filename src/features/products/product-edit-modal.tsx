"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { productEditSchema, type ProductEditFormValues } from "@/lib/validations/product";
import type { CategoryOption, ProductDetail } from "@/types/product";

type ProductEditModalProps = {
  productId: string | null;
  categories: CategoryOption[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (productId: string, values: ProductEditFormValues) => void;
};

export function ProductEditModal({
  productId,
  categories,
  isSubmitting,
  onClose,
  onSubmit
}: ProductEditModalProps) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ProductEditFormValues>({
    resolver: zodResolver(productEditSchema)
  });

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    fetch(`/api/products/${productId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load product.");
        return res.json() as Promise<ProductDetail>;
      })
      .then((detail) => {
        setProduct(detail);
        reset({
          name: detail.name,
          categoryId: detail.categoryId ?? "",
          barcode: detail.barcode,
          sku: detail.sku,
          price: detail.price,
          stock: detail.stock,
          description: detail.description,
          imageUrl: detail.image,
          active: detail.active
        });
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : "Failed to load product."))
      .finally(() => setIsLoading(false));
  }, [productId, reset]);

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
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/50 bg-white/95 p-6 shadow-float backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black">Edit Product</h2>
                <p className="text-sm text-slate-500">Update product information</p>
              </div>
              <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl border border-white/50 bg-white/60 dark:border-slate-700/50 dark:bg-slate-800/60">
                <X size={17} />
              </button>
            </div>

            {isLoading && (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={28} />
              </div>
            )}

            {loadError && (
              <p className="text-center text-sm font-semibold text-red-600">{loadError}</p>
            )}

            {!isLoading && !loadError && product && (
              <form onSubmit={handleSubmit((values) => onSubmit(productId, values))} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Product Name</label>
                  <Input {...register("name")} className="mt-1.5" />
                  {errors.name && <p className="mt-1 text-xs font-semibold text-red-500">{errors.name.message}</p>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Select label="Category" {...register("categoryId")}>
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </Select>
                    {errors.categoryId && <p className="mt-1 text-xs font-semibold text-red-500">{errors.categoryId.message}</p>}
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">SKU</label>
                    <Input {...register("sku")} className="mt-1.5" />
                    {errors.sku && <p className="mt-1 text-xs font-semibold text-red-500">{errors.sku.message}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Barcode</label>
                    <Input {...register("barcode")} className="mt-1.5" />
                    {errors.barcode && <p className="mt-1 text-xs font-semibold text-red-500">{errors.barcode.message}</p>}
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Price (IDR)</label>
                    <Input type="number" {...register("price")} className="mt-1.5" />
                    {errors.price && <p className="mt-1 text-xs font-semibold text-red-500">{errors.price.message}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Stock</label>
                    <Input type="number" {...register("stock")} className="mt-1.5" />
                    {errors.stock && <p className="mt-1 text-xs font-semibold text-red-500">{errors.stock.message}</p>}
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Image URL</label>
                    <Input {...register("imageUrl")} className="mt-1.5" />
                    {errors.imageUrl && <p className="mt-1 text-xs font-semibold text-red-500">{errors.imageUrl.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description</label>
                  <textarea
                    {...register("description")}
                    rows={3}
                    className="glass-input mt-1.5 w-full rounded-xl px-3 py-2 text-sm outline-none"
                  />
                  {errors.description && <p className="mt-1 text-xs font-semibold text-red-500">{errors.description.message}</p>}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button type="submit" disabled={isSubmitting} className="flex-1">
                    {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save Changes"}
                  </Button>
                  <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
