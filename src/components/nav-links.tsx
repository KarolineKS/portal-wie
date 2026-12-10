"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "./ui/cn";

export type NavItem = { href: string; label: string };
type Variant = "top" | "side";

/**
 * O destaque do item ativo depende da URL, então fica atrás de um Suspense;
 * o fallback (sem destaque) entra no HTML estático.
 */
export function NavLinks({ items, variant = "top" }: { items: NavItem[]; variant?: Variant }) {
  return (
    <Suspense fallback={<NavList items={items} variant={variant} pathname={null} />}>
      <ActiveNavList items={items} variant={variant} />
    </Suspense>
  );
}

function ActiveNavList(props: { items: NavItem[]; variant: Variant }) {
  return <NavList {...props} pathname={usePathname()} />;
}

function NavList({
  items,
  variant,
  pathname,
}: {
  items: NavItem[];
  variant: Variant;
  pathname: string | null;
}) {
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
          !!pathname &&
          (pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)));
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
