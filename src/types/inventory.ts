import type { StockStatus } from "@/types/product";

export type StockLogType = "IN" | "OUT" | "ADJUSTMENT" | "EXPIRED";

export type OutletStockItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  category: string;
  image: string;
  outletId: string;
  outletName: string;
  stock: number;
  lowStockAt: number;
  stockStatus: StockStatus;
  price: number;
};

export type StockLogItem = {
  id: string;
  productName: string;
  sku: string;
  outletName: string;
  type: StockLogType;
  quantity: number;
  reason: string;
  createdAt: string;
};

export type StockAlert = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  outletId: string;
  outletName: string;
  stock: number;
  lowStockAt: number;
  stockStatus: "LOW_STOCK" | "OUT_OF_STOCK";
};

export type StockMovementPayload = {
  productId: string;
  outletId: string;
  quantity: number;
  reason: string;
  type: "IN" | "OUT";
};

export type StockTransferPayload = {
  productId: string;
  fromOutletId: string;
  toOutletId: string;
  quantity: number;
  reason?: string;
};

export type InventorySummary = {
  totalValuation: number;
  lowStockCount: number;
  outOfStockCount: number;
  todayMovement: number;
};

export type PaginatedOutletStockResponse = {
  items: OutletStockItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
