import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  CreditCard,
  Home,
  LineChart,
  Package,
  Receipt,
  ShoppingCart,
  Store,
  Users,
  WalletCards,
  Warehouse
} from "lucide-react";
import type { SidebarNavSection } from "@/types/navigation";

export const sidebarNavigation: SidebarNavSection[] = [
  {
    type: "standalone",
    item: {
      href: "/",
      label: "Dashboard",
      icon: Home
    }
  },
  {
    type: "group",
    group: {
      id: "sales",
      label: "Sales",
      icon: ShoppingCart,
      items: [
        { href: "/sales/pos", label: "POS", icon: ShoppingCart },
        { href: "/sales/orders", label: "Orders", icon: Receipt },
        { href: "/sales/payments", label: "Payments", icon: CreditCard }
      ]
    }
  },
  {
    type: "group",
    group: {
      id: "inventory",
      label: "Inventory",
      icon: Package,
      items: [
        { href: "/inventory/items", label: "Items", icon: Package },
        { href: "/inventory/warehouse", label: "Warehouse", icon: Warehouse },
        { href: "/inventory/outlet-stock", label: "Outlet Stock", icon: Store },
        { href: "/inventory/transfer", label: "Transfer", icon: ArrowLeftRight }
      ]
    }
  },
  {
    type: "group",
    group: {
      id: "management",
      label: "Management",
      icon: Building2,
      items: [
        { href: "/management/outlet", label: "Outlet", icon: Building2 },
        { href: "/management/cashier", label: "Cashier", icon: WalletCards },
        { href: "/management/customer", label: "Customer", icon: Users }
      ]
    }
  },
  {
    type: "group",
    group: {
      id: "analytics",
      label: "Analytics",
      icon: BarChart3,
      items: [
        { href: "/analytics/reports", label: "Reports", icon: BarChart3 },
        { href: "/analytics/analytics", label: "Analytics", icon: LineChart }
      ]
    }
  }
];

export const sidebarBrand = {
  outletName: "Ray Cake Sudirman",
  tagline: "Commercial bakery operations"
};
