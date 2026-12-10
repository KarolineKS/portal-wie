import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { UserMenu, UserMenuFallback } from "@/components/user-menu";
import { portalNav } from "./nav";

export default function PortalLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-line sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <Logo href="/painel" />
          <nav aria-label="Principal" className="order-3 w-full sm:order-none sm:w-auto sm:flex-1">
            <NavLinks items={portalNav} />
          </nav>
          <div className="ml-auto">
            <Suspense fallback={<UserMenuFallback />}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
      <footer className="border-line text-ink-soft border-t py-6 text-center text-xs">
        IEEE Women in Engineering · WIE Vision Academy
      </footer>
    </>
  );
}
