import type { LucideIcon } from "lucide-react";

export type SidebarNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export type SidebarNavGroup = {
  id: string;
  label: string;
  icon: LucideIcon;
  items: SidebarNavItem[];
};

export type SidebarStandaloneItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export type SidebarNavSection =
  | { type: "standalone"; item: SidebarStandaloneItem }
  | { type: "group"; group: SidebarNavGroup };

export type BreadcrumbItem = {
  label: string;
  href?: string;
};
