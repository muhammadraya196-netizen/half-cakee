export type DashboardKPI = {
  totalSales: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockProducts: number;
};

export type TopSellingProduct = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  revenue: number;
};

export type RevenueDataPoint = {
  day: string;
  revenue: number;
  orders: number;
};

export type SalesDataPoint = {
  day: string;
  sales: number;
};

export type DashboardAnalytics = {
  kpi: DashboardKPI;
  revenueChart: RevenueDataPoint[];
  salesChart: SalesDataPoint[];
  topSellingProducts: TopSellingProduct[];
  lowStockAlerts: Array<{
    id: string;
    name: string;
    stock: number;
    lowStockAt: number;
    outletName: string;
  }>;
};
