import { sidebarNavigation } from "@/config/sidebar";
import type { BreadcrumbItem, SidebarNavGroup, SidebarNavItem } from "@/types/navigation";

export function isNavItemActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function findActiveNavItem(pathname: string): SidebarNavItem | null {
  for (const section of sidebarNavigation) {
    if (section.type === "standalone" && isNavItemActive(pathname, section.item.href)) {
      return section.item;
    }

    if (section.type === "group") {
      const activeItem = section.group.items.find((item) => isNavItemActive(pathname, item.href));
      if (activeItem) {
        return activeItem;
      }
    }
  }

  return null;
}

export function findActiveNavGroup(pathname: string): SidebarNavGroup | null {
  for (const section of sidebarNavigation) {
    if (section.type === "group") {
      const hasActiveItem = section.group.items.some((item) => isNavItemActive(pathname, item.href));
      if (hasActiveItem) {
        return section.group;
      }
    }
  }

  return null;
}

export function getInitialOpenGroups(pathname: string): Record<string, boolean> {
  const openGroups: Record<string, boolean> = {};

  for (const section of sidebarNavigation) {
    if (section.type === "group") {
      openGroups[section.group.id] = section.group.items.some((item) => isNavItemActive(pathname, item.href));
    }
  }

  return openGroups;
}

export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  if (pathname === "/") {
    return [{ label: "Dashboard" }];
  }

  for (const section of sidebarNavigation) {
    if (section.type === "standalone" && isNavItemActive(pathname, section.item.href)) {
      return [{ label: "Dashboard", href: "/" }, { label: section.item.label }];
    }

    if (section.type === "group") {
      const activeItem = section.group.items.find((item) => isNavItemActive(pathname, item.href));
      if (activeItem) {
        return [
          { label: "Dashboard", href: "/" },
          { label: section.group.label },
          { label: activeItem.label }
        ];
      }
    }
  }

  const segments = pathname.split("/").filter(Boolean);
  return [
    { label: "Dashboard", href: "/" },
    ...segments.map((segment, index) => ({
      label: segment.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
      href: index < segments.length - 1 ? `/${segments.slice(0, index + 1).join("/")}` : undefined
    }))
  ];
}

export function flattenNavItems() {
  return sidebarNavigation.flatMap((section) =>
    section.type === "standalone" ? [section.item] : section.group.items
  );
}
