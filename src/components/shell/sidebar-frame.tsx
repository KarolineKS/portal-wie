"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

function CloseOnNavigate({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const pathname = usePathname();
  useEffect(() => {
    dialog.current?.close();
  }, [pathname, dialog]);
  return null;
}

export function SidebarFrame({
  topbar,
  children,
}: {
  topbar: React.ReactNode;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-2 lg:hidden">
        {topbar}
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            dialog.current?.showModal();
          }}
          aria-label="Abrir menu"
          aria-controls="menu-mobile"
          aria-expanded={open}
          className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-ink hover:bg-mist"
        >
          Menu <Menu className="size-5" aria-hidden />
        </button>
      </header>
      <Suspense>
        <CloseOnNavigate dialog={dialog} />
      </Suspense>
      <dialog
        id="menu-mobile"
        ref={dialog}
        aria-label="Menu de navegação"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest("a[href]")) dialog.current?.close();
          if (
            e.target === e.currentTarget &&
            e.clientX >= e.currentTarget.getBoundingClientRect().right
          )
            dialog.current?.close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[90vw] overflow-y-auto bg-white p-0 text-ink backdrop:bg-night/45"
      >
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => dialog.current?.close()}
          className="absolute top-4 right-2 z-10 grid size-11 place-items-center rounded-md text-white hover:bg-white/10"
        >
          <X className="size-5" aria-hidden />
        </button>
        {open && <div className="flex min-h-full flex-col">{children}</div>}
      </dialog>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r border-line bg-white lg:flex">
        {children}
      </aside>
    </>
  );
}
