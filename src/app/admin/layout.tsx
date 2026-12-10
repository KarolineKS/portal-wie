import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { adminNav } from "./nav";

// Cada página e Server Action do admin chama requireAdmin(); o layout é só a moldura.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="border-line border-b bg-white px-4 py-4 lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0 lg:px-5 lg:py-6">
        <div className="flex items-center justify-between lg:block">
          <Logo href="/admin" />
          <p className="text-orchid font-mono text-[10px] tracking-[0.2em] uppercase lg:mt-2">
            Administração
          </p>
        </div>
        <nav aria-label="Administração" className="mt-4 lg:mt-8">
          <NavLinks items={adminNav} variant="side" />
        </nav>
        <Link
          href="/painel"
          className="text-ink-soft hover:text-violet mt-6 hidden text-sm lg:block"
        >
          ← Voltar ao portal
        </Link>
      </aside>
      <main className="w-full flex-1 px-4 py-8 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
