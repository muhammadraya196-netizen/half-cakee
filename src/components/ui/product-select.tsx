"use client";

import { useEffect, useState } from "react";
import { Select } from "@/components/ui/select";
import type { ProductListItem } from "@/types/product";

type ProductSelectProps = {
  value: string;
  onChange: (productId: string) => void;
  label?: string;
};

export function ProductSelect({ value, onChange, label = "Product" }: ProductSelectProps) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?pageSize=50&sort=latest")
      .then((r) => r.json())
      .then((data: { items: ProductListItem[] }) => setProducts(data.items ?? []))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <Select label={label} value={value} onChange={(e) => onChange(e.target.value)} disabled={isLoading}>
      <option value="">{isLoading ? "Loading products..." : "Select product"}</option>
      {products.map((product) => (
        <option key={product.id} value={product.id}>
          {product.name} ({product.sku}) — stock {product.stock}
        </option>
      ))}
    </Select>
  );
}
