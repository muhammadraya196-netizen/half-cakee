import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStockStatus } from "@/lib/stock";
import {
  getMockInventorySummary,
  getMockOutletStock,
  getMockStockAlerts,
  getMockStockLogs,
  mockAdjustStock,
  mockTransferStock
} from "@/server/inventory/inventory-mock";
import type {
  InventorySummary,
  OutletStockItem,
  PaginatedOutletStockResponse,
  StockAlert,
  StockLogItem,
  StockMovementPayload,
  StockTransferPayload
} from "@/types/inventory";

export async function getInventorySummary(): Promise<InventorySummary> {
  try {
    const inventories = await prisma.inventory.findMany({
      include: { product: { select: { cost: true } } }
    });

    const totalValuation = inventories.reduce(
      (sum, row) => sum + Number(row.product.cost) * row.stock,
      0
    );

    let lowStockCount = 0;
    let outOfStockCount = 0;
    for (const row of inventories) {
      const status = getStockStatus(row.stock, row.lowStockAt);
      if (status === "LOW_STOCK") lowStockCount++;
      if (status === "OUT_OF_STOCK") outOfStockCount++;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMovement = await prisma.stockLog.aggregate({
      where: { createdAt: { gte: today } },
      _sum: { quantity: true }
    });

    return {
      totalValuation,
      lowStockCount,
      outOfStockCount,
      todayMovement: todayMovement._sum.quantity ?? 0
    };
  } catch {
    return getMockInventorySummary();
  }
}

export async function getOutletStockPaginated(params: {
  page?: number;
  pageSize?: number;
  outletId?: string;
  search?: string;
}): Promise<PaginatedOutletStockResponse> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 10));
  const skip = (page - 1) * pageSize;

  const where: Prisma.InventoryWhereInput = {};
  if (params.outletId) where.outletId = params.outletId;
  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { product: { name: { contains: q, mode: "insensitive" } } },
      { product: { sku: { contains: q, mode: "insensitive" } } }
    ];
  }

  try {
    const [rows, total] = await Promise.all([
      prisma.inventory.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { stock: "asc" },
        include: {
          product: { include: { category: true } },
          outlet: true
        }
      }),
      prisma.inventory.count({ where })
    ]);

    const items: OutletStockItem[] = rows.map((row) => ({
      id: row.id,
      productId: row.productId,
      productName: row.product.name,
      sku: row.product.sku,
      category: row.product.category.name,
      image: row.product.imageUrl,
      outletId: row.outletId,
      outletName: row.outlet.name,
      stock: row.stock,
      lowStockAt: row.lowStockAt,
      stockStatus: getStockStatus(row.stock, row.lowStockAt),
      price: Number(row.product.price)
    }));

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  } catch {
    return getMockOutletStock(params);
  }
}

export async function getStockLogs(limit = 20): Promise<StockLogItem[]> {
  try {
    const logs = await prisma.stockLog.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        inventory: {
          include: {
            product: true,
            outlet: true
          }
        }
      }
    });

    return logs.map((log) => ({
      id: log.id,
      productName: log.inventory.product.name,
      sku: log.inventory.product.sku,
      outletName: log.inventory.outlet.name,
      type: log.type,
      quantity: log.quantity,
      reason: log.reason,
      createdAt: log.createdAt.toISOString()
    }));
  } catch {
    return getMockStockLogs(limit);
  }
}

export async function getStockAlerts(): Promise<StockAlert[]> {
  try {
    const all = await prisma.inventory.findMany({
      include: { product: true, outlet: true },
      orderBy: { stock: "asc" }
    });
    const inventories = all.filter((row) => row.stock <= row.lowStockAt).slice(0, 50);

    return inventories.map((row) => ({
      id: row.id,
      productId: row.productId,
      productName: row.product.name,
      sku: row.product.sku,
      outletId: row.outletId,
      outletName: row.outlet.name,
      stock: row.stock,
      lowStockAt: row.lowStockAt,
      stockStatus: row.stock <= 0 ? "OUT_OF_STOCK" : "LOW_STOCK"
    }));
  } catch {
    return getMockStockAlerts();
  }
}

export async function adjustStock(payload: StockMovementPayload): Promise<{ success: boolean; message: string }> {
  try {
    const inventory = await prisma.inventory.findUnique({
      where: { productId_outletId: { productId: payload.productId, outletId: payload.outletId } }
    });

    if (!inventory) {
      return { success: false, message: "Inventory record not found." };
    }

    if (payload.type === "OUT" && inventory.stock < payload.quantity) {
      return { success: false, message: "Insufficient stock for this operation." };
    }

    const newStock = payload.type === "IN"
      ? inventory.stock + payload.quantity
      : inventory.stock - payload.quantity;

    await prisma.$transaction([
      prisma.inventory.update({
        where: { id: inventory.id },
        data: { stock: newStock }
      }),
      prisma.stockLog.create({
        data: {
          inventoryId: inventory.id,
          type: payload.type,
          quantity: payload.quantity,
          reason: payload.reason
        }
      })
    ]);

    return { success: true, message: `Stock ${payload.type === "IN" ? "added" : "removed"} successfully.` };
  } catch {
    return mockAdjustStock(payload);
  }
}

export async function transferStock(payload: StockTransferPayload): Promise<{ success: boolean; message: string }> {
  if (payload.fromOutletId === payload.toOutletId) {
    return { success: false, message: "Source and destination outlets must be different." };
  }

  try {
    const source = await prisma.inventory.findUnique({
      where: { productId_outletId: { productId: payload.productId, outletId: payload.fromOutletId } }
    });

    if (!source || source.stock < payload.quantity) {
      return { success: false, message: "Insufficient stock at source outlet." };
    }

    const destination = await prisma.inventory.findUnique({
      where: { productId_outletId: { productId: payload.productId, outletId: payload.toOutletId } }
    });

    const reason = payload.reason ?? "Inter-outlet stock transfer";

    await prisma.$transaction(async (tx) => {
      await tx.inventory.update({
        where: { id: source.id },
        data: { stock: source.stock - payload.quantity }
      });

      await tx.stockLog.create({
        data: { inventoryId: source.id, type: "OUT", quantity: payload.quantity, reason: `Transfer out: ${reason}` }
      });

      if (destination) {
        await tx.inventory.update({
          where: { id: destination.id },
          data: { stock: destination.stock + payload.quantity }
        });
        await tx.stockLog.create({
          data: { inventoryId: destination.id, type: "IN", quantity: payload.quantity, reason: `Transfer in: ${reason}` }
        });
      } else {
        const created = await tx.inventory.create({
          data: {
            productId: payload.productId,
            outletId: payload.toOutletId,
            stock: payload.quantity,
            lowStockAt: source.lowStockAt
          }
        });
        await tx.stockLog.create({
          data: { inventoryId: created.id, type: "IN", quantity: payload.quantity, reason: `Transfer in: ${reason}` }
        });
      }
    });

    return { success: true, message: "Stock transferred successfully." };
  } catch {
    return mockTransferStock(payload);
  }
}
