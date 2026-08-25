"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { DashboardIcon, FolderIcon } from "@/components/ui/icons";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isActive: (pathname: string) => boolean;
};

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Tableau de bord",
    icon: DashboardIcon,
    isActive: (pathname) => pathname === "/dashboard",
  },
  {
    href: "/projects",
    label: "Projets",
    icon: FolderIcon,
    isActive: (pathname) => pathname.startsWith("/projects"),
  },
];

export function PrimaryNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation principale" className="flex items-center gap-2">
      {navItems.map((item) => {
        const active = item.isActive(pathname);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors sm:min-w-40 sm:px-5 ${
              active
                ? "bg-ink text-white"
                : "text-brand-strong hover:bg-brand-soft"
            }`}
          >
            <Icon className="size-5 shrink-0" />
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
