"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";

function CloseOnNavigate({ onChange }: { onChange: () => void }) {
  const pathname = usePathname();
  useEffect(onChange, [pathname, onChange]);
  return null;
}

/** Menu lateral fixo no desktop e gaveta no celular. */
export function SidebarFrame({
  topbar,
  children,
}: {
  topbar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-night px-4 py-3 lg:hidden">
        {topbar}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
          aria-expanded={open}
          className="rounded-lg p-2 text-white hover:bg-white/10"
        >
          <Menu className="size-5" />
        </button>
      </div>
      <Suspense>
        <CloseOnNavigate onChange={() => setOpen(false)} />
      </Suspense>
      {open && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-night/60 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto bg-night text-white transition-transform lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Fechar menu"
          className="absolute top-4 right-3 rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
        >
          <X className="size-5" />
        </button>
        {children}
      </aside>
    </>
  );
}
