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
    <nav
      aria-label="Navigation principale"
      className="flex items-center gap-2 lg:gap-4"
    >
      {navItems.map((item) => {
        const active = item.isActive(pathname);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-3 text-sm font-normal transition-colors sm:min-w-40 sm:px-5 lg:min-h-[78px] lg:w-[248px] lg:gap-4 lg:text-base ${
              active
                ? "bg-[#0f0f0f] text-white"
                : "bg-white text-brand-strong hover:bg-brand-soft"
            }`}
          >
            <Icon className="size-5 shrink-0 lg:size-6" />
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
