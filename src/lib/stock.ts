import type { StockStatus } from "@/types/product";

export function getStockStatus(stock: number, lowStockAt: number): StockStatus {
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= lowStockAt) return "LOW_STOCK";
  return "IN_STOCK";
}

export function stockStatusLabel(status: StockStatus): string {
  switch (status) {
    case "IN_STOCK":
      return "In Stock";
    case "LOW_STOCK":
      return "Low Stock";
    case "OUT_OF_STOCK":
      return "Out of Stock";
  }
}
