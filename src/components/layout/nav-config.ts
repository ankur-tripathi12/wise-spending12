import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesColumn,
  Wallet,
  Lightbulb,
  Upload,
  Settings,
  MoreHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const PRIMARY_NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { to: "/budgets", label: "Budgets", icon: Wallet },
  { to: "/insights", label: "Insights", icon: Lightbulb },
];

export const SECONDARY_NAV: NavItem[] = [
  { to: "/import", label: "Import", icon: Upload },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const MOBILE_NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { to: "/budgets", label: "Budgets", icon: Wallet },
];

export const MORE_NAV: NavItem[] = [
  { to: "/insights", label: "Insights", icon: Lightbulb },
  { to: "/import", label: "Import", icon: Upload },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const MORE_ICON = MoreHorizontal;

/** Active-state helper shared by sidebar and bottom navigation. */
export function useIsActive() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (to: string) =>
    to === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(to);
}

export { Link };
