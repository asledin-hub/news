import {
  BarChart3,
  Bookmark,
  LayoutDashboard,
  Newspaper,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";

export type NavItem = {
  href: string;
  key: "dashboard" | "news" | "selected" | "reports" | "settings";
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/news", key: "news", icon: Newspaper },
  { href: "/selected", key: "selected", icon: Bookmark },
  { href: "/reports", key: "reports", icon: BarChart3 },
  { href: "/settings", key: "settings", icon: Settings },
];

export function navLabel(locale: Locale, key: NavItem["key"]) {
  const d = getDictionary(locale).nav;
  return d[key];
}

export function navDesc(locale: Locale, key: NavItem["key"]) {
  const d = getDictionary(locale).nav;
  return d[`${key}Desc` as keyof typeof d] as string;
}

export function isNavActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function pageMeta(locale: Locale, pathname: string) {
  const d = getDictionary(locale).page;
  if (pathname === "/dashboard") return d.dashboard;
  if (pathname.startsWith("/news/")) return d.story;
  if (pathname.startsWith("/news")) return d.news;
  if (pathname.startsWith("/selected")) return d.selected;
  if (pathname.startsWith("/reports")) return d.reports;
  if (pathname.startsWith("/settings")) return d.settings;
  return d.dashboard;
}
