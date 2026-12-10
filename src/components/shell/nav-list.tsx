"use client";

import {
  Award,
  CalendarDays,
  ClipboardList,
  CalendarRange,
  FolderOpen,
  Gift,
  Home,
  LayoutDashboard,
  Library,
  MessagesSquare,
  Plus,
  Sparkles,
  Trophy,
  UserCog,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/components/ui/cn";
import type { NavIcon, NavItem } from "./nav-config";

const ICONS: Record<NavIcon, typeof Home> = {
  home: Home,
  agenda: CalendarDays,
  calendar: CalendarRange,
  library: Library,
  community: MessagesSquare,
  users: Users,
  trophy: Trophy,
  gift: Gift,
  admin: LayoutDashboard,
  plus: Plus,
  docs: FolderOpen,
  raffle: Sparkles,
  members: UserCog,
  tasks: ClipboardList,
  award: Award,
};

function isActive(pathname: string | null, item: NavItem) {
  if (!pathname) return false;
  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function List({ items, pathname }: { items: NavItem[]; pathname: string | null }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = isActive(pathname, item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-white/12 text-white"
                  : "text-white/65 hover:bg-white/6 hover:text-white",
              )}
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-[18px] shrink-0",
                  active ? "text-gold" : "text-white/50 group-hover:text-white/80",
                )}
              />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveList({ items }: { items: NavItem[] }) {
  return <List items={items} pathname={usePathname()} />;
}

/** O item ativo depende da URL; fica atrás de Suspense para não travar o prerender. */
export function NavList({ items }: { items: NavItem[] }) {
  return (
    <Suspense fallback={<List items={items} pathname={null} />}>
      <ActiveList items={items} />
    </Suspense>
  );
}
