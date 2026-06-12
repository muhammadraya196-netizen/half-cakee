import { getStockStatus } from "@/lib/stock";
import { productCatalogSeed } from "@/server/products/product-catalog";
import type {
  InventorySummary,
  PaginatedOutletStockResponse,
  StockAlert,
  StockLogItem,
  StockMovementPayload,
  StockTransferPayload
} from "@/types/inventory";

const MOCK_OUTLETS = [
  { id: "out_ray_sudirman", name: "Ray Cake Sudirman" },
  { id: "out_ray_kemang", name: "Ray Cake Kemang" },
  { id: "out_ray_bandung", name: "Ray Cake Bandung" }
];

const mockLogs: StockLogItem[] = [
  { id: "log-1", productName: "Strawberry Chantilly Slice", sku: "RAY-CAK-014", outletName: "Ray Cake Sudirman", type: "OUT", quantity: 2, reason: "QRIS sale", createdAt: new Date().toISOString() },
  { id: "log-2", productName: "Butter Croissant", sku: "RAY-PAS-021", outletName: "Ray Cake Sudirman", type: "IN", quantity: 24, reason: "Supplier delivery", createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "log-3", productName: "Pandan Klepon Cake", sku: "RAY-CAK-033", outletName: "Ray Cake Kemang", type: "OUT", quantity: 1, reason: "Expired removal", createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: "log-4", productName: "Iced Latte", sku: "RAY-COF-007", outletName: "Ray Cake Bandung", type: "ADJUSTMENT", quantity: 5, reason: "Manual adjustment by Store Admin", createdAt: new Date(Date.now() - 10800000).toISOString() }
];

export function getMockInventorySummary(): InventorySummary {
  const totalValuation = productCatalogSeed.reduce((sum, p) => sum + p.cost * p.stock, 0);
  const lowStock = productCatalogSeed.filter((p) => getStockStatus(p.stock, p.lowStockAt) === "LOW_STOCK").length;
  const outOfStock = productCatalogSeed.filter((p) => p.stock <= 0).length;
  return { totalValuation, lowStockCount: lowStock, outOfStockCount: outOfStock, todayMovement: 146 };
}

export function getMockOutletStock(params: {
  page?: number;
  pageSize?: number;
  outletId?: string;
  search?: string;
}): PaginatedOutletStockResponse {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 10));
  const outlet = MOCK_OUTLETS.find((o) => o.id === params.outletId) ?? MOCK_OUTLETS[0];
  const search = (params.search ?? "").toLowerCase();

  let items = productCatalogSeed
    .filter((p) => !search || `${p.name} ${p.sku}`.toLowerCase().includes(search))
    .map((p, i) => ({
      id: `inv-${i}`,
      productId: `mock-${p.sku}`,
      productName: p.name,
      sku: p.sku,
      category: p.category,
      image: p.imageUrl,
      outletId: outlet.id,
      outletName: outlet.name,
      stock: Math.max(0, p.stock - i * 2),
      lowStockAt: p.lowStockAt,
      stockStatus: getStockStatus(Math.max(0, p.stock - i * 2), p.lowStockAt),
      price: p.price
    }));

  const total = items.length;
  const skip = (page - 1) * pageSize;
  items = items.slice(skip, skip + pageSize);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export function getMockStockLogs(limit: number): StockLogItem[] {
  return mockLogs.slice(0, limit);
}

export function getMockStockAlerts(): StockAlert[] {
  return productCatalogSeed
    .filter((p) => p.stock <= p.lowStockAt)
    .map((p, i) => ({
      id: `alert-${i}`,
      productId: `mock-${p.sku}`,
      productName: p.name,
      sku: p.sku,
      outletId: MOCK_OUTLETS[i % MOCK_OUTLETS.length].id,
      outletName: MOCK_OUTLETS[i % MOCK_OUTLETS.length].name,
      stock: p.stock,
      lowStockAt: p.lowStockAt,
      stockStatus: p.stock <= 0 ? "OUT_OF_STOCK" as const : "LOW_STOCK" as const
    }));
}

export function mockAdjustStock(payload: StockMovementPayload): { success: boolean; message: string } {
  mockLogs.unshift({
    id: `log-${Date.now()}`,
    productName: "Product",
    sku: payload.productId,
    outletName: MOCK_OUTLETS.find((o) => o.id === payload.outletId)?.name ?? "Outlet",
    type: payload.type,
    quantity: payload.quantity,
    reason: payload.reason,
    createdAt: new Date().toISOString()
  });
  return { success: true, message: `Stock ${payload.type === "IN" ? "added" : "removed"} (demo mode).` };
}

export function mockTransferStock(payload: StockTransferPayload): { success: boolean; message: string } {
  const from = MOCK_OUTLETS.find((o) => o.id === payload.fromOutletId)?.name ?? "Source";
  const to = MOCK_OUTLETS.find((o) => o.id === payload.toOutletId)?.name ?? "Destination";
  mockLogs.unshift({
    id: `log-${Date.now()}`,
    productName: "Transferred Product",
    sku: payload.productId,
    outletName: `${from} → ${to}`,
    type: "ADJUSTMENT",
    quantity: payload.quantity,
    reason: payload.reason ?? "Stock transfer",
    createdAt: new Date().toISOString()
  });
  return { success: true, message: "Stock transferred (demo mode)." };
}
