import { prisma } from "@/lib/prisma";
import { productCatalogSeed } from "@/server/products/product-catalog";
import { orders, revenueSeries } from "@/lib/data";
import type { DashboardAnalytics } from "@/types/analytics";
import { getStockStatus } from "@/lib/stock";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  try {
    const [transactions, transactionItems, inventories] = await Promise.all([
      prisma.transaction.findMany({
        where: { status: "PAID" },
        include: { items: { include: { product: true } } }
      }),
      prisma.transactionItem.findMany({
        include: { product: true }
      }),
      prisma.inventory.findMany({
        include: { product: true, outlet: true }
      })
    ]);

    const totalRevenue = transactions.reduce((sum, t) => sum + Number(t.total), 0);
    const totalOrders = transactions.length;
    const totalSales = transactionItems.reduce((sum, item) => sum + item.quantity, 0);

    const lowStockProducts = inventories.filter(
      (row) => getStockStatus(row.stock, row.lowStockAt) !== "IN_STOCK"
    ).length;

    const productSales = new Map<string, { name: string; sku: string; quantity: number; revenue: number }>();
    for (const item of transactionItems) {
      const current = productSales.get(item.productId) ?? {
        name: item.product.name,
        sku: item.product.sku,
        quantity: 0,
        revenue: 0
      };
      current.quantity += item.quantity;
      current.revenue += Number(item.unitPrice) * item.quantity;
      productSales.set(item.productId, current);
    }

    const topSellingProducts = Array.from(productSales.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const revenueChart = buildRevenueChart(transactions);
    const salesChart = revenueChart.map((point) => ({ day: point.day, sales: point.orders }));

    const lowStockAlerts = inventories
      .filter((row) => row.stock <= row.lowStockAt)
      .slice(0, 6)
      .map((row) => ({
        id: row.id,
        name: row.product.name,
        stock: row.stock,
        lowStockAt: row.lowStockAt,
        outletName: row.outlet.name
      }));

    return {
      kpi: { totalSales, totalOrders, totalRevenue, lowStockProducts },
      revenueChart,
      salesChart,
      topSellingProducts,
      lowStockAlerts
    };
  } catch {
    return getMockDashboardAnalytics();
  }
}

function buildRevenueChart(
  transactions: Array<{ total: unknown; createdAt: Date }>
): Array<{ day: string; revenue: number; orders: number }> {
  const chart = DAYS.map((day) => ({ day, revenue: 0, orders: 0 }));

  for (const tx of transactions) {
    const dayIndex = tx.createdAt.getDay();
    const mapped = dayIndex === 0 ? 6 : dayIndex - 1;
    if (mapped < chart.length) {
      chart[mapped].revenue += Number(tx.total);
      chart[mapped].orders += 1;
    }
  }

  if (chart.every((point) => point.revenue === 0)) {
    return revenueSeries;
  }

  return chart;
}

function getMockDashboardAnalytics(): DashboardAnalytics {
  const totalRevenue = orders.reduce((sum, o) => (o.status === "Paid" ? sum + o.total : sum), 0);
  const lowStock = productCatalogSeed.filter((p) => p.stock <= p.lowStockAt);

  const topSellingProducts = productCatalogSeed
    .slice(0, 5)
    .map((p, i) => ({
      id: `mock-${p.sku}`,
      name: p.name,
      sku: p.sku,
      quantity: 120 - i * 18,
      revenue: p.price * (120 - i * 18)
    }));

  return {
    kpi: {
      totalSales: 847,
      totalOrders: orders.length,
      totalRevenue,
      lowStockProducts: lowStock.length
    },
    revenueChart: revenueSeries,
    salesChart: revenueSeries.map((point) => ({ day: point.day, sales: point.orders })),
    topSellingProducts,
    lowStockAlerts: lowStock.map((p, i) => ({
      id: `alert-${i}`,
      name: p.name,
      stock: p.stock,
      lowStockAt: p.lowStockAt,
      outletName: "Ray Cake Sudirman"
    }))
  };
}
