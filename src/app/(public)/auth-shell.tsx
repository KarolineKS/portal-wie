import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";
import iris from "../../../public/site/iris.webp";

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
    <div className="mx-auto flex min-h-dvh w-full max-w-[100rem] flex-col bg-canvas lg:grid lg:grid-cols-2 lg:p-4">
      <aside className="relative hidden min-h-[38rem] overflow-hidden rounded-[1.25rem] bg-night lg:flex lg:flex-col">
        <div className="relative min-h-64 flex-1">
          <Image
            src={iris}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 1024px) 50vw, 1px"
            className="object-cover"
          />
        </div>
        <div className="px-9 py-9 text-white xl:px-12 xl:py-10">
          <p className="max-w-[15ch] font-display text-4xl leading-[1.08] font-semibold tracking-tight xl:text-5xl">
            Visão computacional{" "}
            <em className="font-serif font-normal text-[#d8c9ff]">na prática.</em>
          </p>
          <p className="mt-5 text-sm text-white/75">IEEE Women in Engineering · Grupo WATTS</p>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 lg:border-0 lg:px-8">
          <Logo />
          <Link
            href="/#programacao"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-violet"
          >
            <ArrowLeft className="size-4" aria-hidden /> Programação
          </Link>
        </header>
        <div className="mx-auto flex w-full max-w-[30rem] flex-1 flex-col justify-center px-5 py-12 sm:px-8">
          <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] leading-[1.09] font-bold tracking-[-0.035em]">
            {title}
          </h1>
          {subtitle && <p className="mt-3 leading-relaxed text-ink-soft">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function AuthFormFallback() {
  return (
    <div role="status" className="animate-pulse space-y-4">
      <span className="sr-only">Carregando formulário…</span>
      <div className="h-12 rounded-lg bg-mist" />
      <div className="h-12 rounded-lg bg-mist" />
    </div>
  );
}
