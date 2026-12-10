import { Suspense } from "react";
import { Logo } from "@/components/logo";
import type { NavItem } from "./nav-config";
import { NavList } from "./nav-list";
import { SidebarFrame } from "./sidebar-frame";
import { SidebarUser, SidebarUserFallback } from "./sidebar-user";

/** Moldura das áreas logadas: menu lateral escuro (estilo Notion/Linear) e conteúdo claro. */
export function AppShell({
  nav,
  area,
  home,
  children,
}: {
  nav: NavItem[];
  area: "portal" | "admin";
  home: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <SidebarFrame topbar={<Logo href={home} tone="dark" />}>
        <div className="relative flex flex-1 flex-col gap-6 px-4 py-6">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-linear-180 from-violet/30 via-violet/10 to-transparent"
          />
          <div className="relative px-2">
            <Logo href={home} tone="dark" />
            {area === "admin" && (
              <p className="mt-3 inline-block rounded-full bg-orchid/20 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.2em] text-orchid uppercase">
                Administração
              </p>
            )}
          </div>
          <nav aria-label={area === "admin" ? "Administração" : "Principal"} className="relative">
            <NavList items={nav} />
          </nav>
          <div className="relative mt-auto">
            <Suspense fallback={<SidebarUserFallback />}>
              <SidebarUser area={area} />
            </Suspense>
          </div>
        </div>
      </SidebarFrame>
      <main className="w-full min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
