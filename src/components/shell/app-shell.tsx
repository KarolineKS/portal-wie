import { Suspense } from "react";
import { Logo } from "@/components/logo";
import type { NavItem } from "./nav-config";
import { NavList } from "./nav-list";
import { SidebarFrame } from "./sidebar-frame";
import { SidebarUser, SidebarUserFallback } from "./sidebar-user";

/** Moldura das áreas logadas: menu lateral claro e conteúdo. */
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
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-lg bg-white p-3 text-violet focus:not-sr-only focus:absolute"
      >
        Pular para o conteúdo
      </a>
      <SidebarFrame topbar={<Logo href={home} />}>
        <div className="flex flex-1 flex-col gap-5 pb-4">
          <div className="academy-masthead flex min-h-24 items-center px-5">
            <Logo href={home} tone="dark" />
          </div>
          {area === "admin" && (
            <p className="px-5 text-xs font-medium text-ink-faint">Administração</p>
          )}
          <nav aria-label={area === "admin" ? "Administração" : "Principal"} className="px-3">
            <NavList items={nav} />
          </nav>
          <div className="mt-auto px-3">
            <Suspense fallback={<SidebarUserFallback />}>
              <SidebarUser area={area} />
            </Suspense>
          </div>
        </div>
      </SidebarFrame>
      <main
        id="conteudo"
        tabIndex={-1}
        className="w-full min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10"
      >
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
