"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "./ui/cn";

export type NavItem = { href: string; label: string };

export function NavLinks({
  items,
  variant = "top",
}: {
  items: NavItem[];
  variant?: "top" | "side";
}) {
  const pathname = usePathname();
  return (
    <ul
      className={cn(
        variant === "top"
          ? "-mx-1 flex [scrollbar-width:none] gap-1 overflow-x-auto"
          : "flex flex-col gap-1",
      )}
    >
      {items.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                active ? "bg-ink text-white" : "text-ink-soft hover:bg-mist hover:text-ink",
                variant === "side" && "rounded-xl",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
