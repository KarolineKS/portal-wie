import Link from "next/link";
import { BrandArt } from "@/components/logo";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-dvh flex-1 lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-night p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -top-32 -right-24 size-[34rem] rounded-full bg-violet/40 blur-[110px]"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-20 size-[28rem] rounded-full bg-orchid/25 blur-[110px]"
        />
        <div aria-hidden className="absolute inset-0 pixel-grid opacity-40" />
        <Link href="/" className="relative font-mono text-xs tracking-[0.25em] text-gold uppercase">
          ← WIE Vision Academy
        </Link>
        <div className="relative">
          <div aria-hidden className="absolute inset-[18%] rounded-full bg-white/70 blur-3xl" />
          <BrandArt priority className="relative mx-auto h-auto w-full max-w-md drop-shadow-2xl" />
        </div>
        <p className="relative max-w-md font-display text-3xl leading-tight font-bold">
          Cada aula, cada gravação e cada conquista num só lugar.
        </p>
      </section>
      <section className="flex items-center justify-center bg-white p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 block lg:hidden" aria-label="Início">
            <BrandArt priority className="mx-auto h-auto w-40" />
          </Link>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  );
}
