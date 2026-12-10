import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { EventPass } from "@/features/site/components/event-pass";
import { getPublicSite } from "@/features/site/queries";

async function NextEventPass() {
  const { program } = await getPublicSite();
  return <EventPass next={program[0]} />;
}

/**
 * Entrada do portal: fundo claro com o brilho do logo, a credencial do evento à esquerda
 * e o formulário num cartão à direita.
 */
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
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#f7f5ff]">
      <div
        aria-hidden
        className="absolute -top-40 -left-32 size-[38rem] rounded-full bg-iris/25 blur-[120px]"
      />
      <div
        aria-hidden
        className="absolute top-1/3 -right-40 size-[34rem] rounded-full bg-orchid/20 blur-[120px]"
      />
      <div aria-hidden className="absolute inset-0 circuit-bg" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-violet"
        >
          <ArrowLeft className="size-4" aria-hidden /> Ver programação
        </Link>
      </header>

      <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-12 lg:grid-cols-2 lg:gap-16">
        <div className="hidden lg:block">
          <Suspense fallback={<EventPass />}>
            <NextEventPass />
          </Suspense>
        </div>
        <div className="mx-auto w-full max-w-md rounded-[2rem] bg-white/85 p-8 shadow-xl ring-1 shadow-violet/10 ring-line backdrop-blur sm:p-10">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
