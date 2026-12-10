import {
  ArrowRight,
  CalendarDays,
  Code2,
  MapPin,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BrandArt, Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";
import { DateTile } from "@/features/events/components/date-tile";
import { SpeakerCard, SpeakerChips } from "@/features/speakers/components/speaker-card";
import { SocialLinks } from "@/features/site/components/social-links";
import { CircuitLines, PixelField } from "@/features/site/components/decor";
import { SITE } from "@/features/site/config";
import { getPublicSite } from "@/features/site/queries";
import { formatTime } from "@/lib/dates";

const PILLARS = [
  {
    title: "Treinamento prático",
    text: "Fundamentos de visão computacional e processamento de imagens. Aprenda na prática com especialistas na área.",
    Icon: Code2,
  },
  {
    title: "Liderança feminina",
    text: "Fomento da participação de mulheres em pesquisa e tecnologia.",
    Icon: Sparkles,
  },
  { title: "Público-alvo", text: SITE.audience, Icon: Users },
];

const STEPS = [
  {
    title: "Crie sua conta",
    text: "Em um minuto você tem acesso à programação, aos materiais e à comunidade.",
    Icon: UserPlus,
  },
  {
    title: "Vá às aulas e faça check-in",
    text: "Digite o código mostrado na aula. Cada presença vale pontos.",
    Icon: CalendarDays,
  },
  {
    title: "Reveja, entregue e suba no ranking",
    text: "Assista às gravações, entregue as atividades e concorra aos sorteios.",
    Icon: Trophy,
  },
];

export default function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <PixelField className="pointer-events-none absolute top-0 right-0 w-56 sm:w-72" />
      <CircuitLines className="pointer-events-none absolute top-[38rem] left-0 hidden w-44 lg:block" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav
          aria-label="Seções"
          className="hidden items-center gap-7 text-sm font-semibold text-ink-soft md:flex"
        >
          <a href="#programacao" className="hover:text-violet">
            Programação
          </a>
          <a href="#palestrantes" className="hover:text-violet">
            Palestrantes
          </a>
          <a href="#como-funciona" className="hover:text-violet">
            Como funciona
          </a>
        </nav>
        <div className="flex gap-2">
          <Link href="/entrar" className={buttonClass("ghost")}>
            Entrar
          </Link>
          <Link href="/cadastro" className={buttonClass("primary")}>
            Inscrever-se
          </Link>
        </div>
      </header>

      <main className="relative">
        <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-12 lg:grid-cols-[1fr_1.05fr] lg:pt-10">
          <div className="relative order-2 lg:order-1">
            <div aria-hidden className="absolute inset-[12%] rounded-full bg-white blur-2xl" />
            <BrandArt priority className="relative mx-auto h-auto w-full max-w-xl" />
          </div>
          <div className="order-1 lg:order-2">
            <h1 className="font-display leading-[0.92] font-black tracking-tight text-ink">
              <span className="block text-5xl sm:text-6xl">O WIE</span>
              <span className="block brand-gradient-text text-7xl sm:text-[6.5rem]">VISION</span>
              <span className="block text-5xl sm:text-[4.6rem]">ACADEMY</span>
            </h1>
            <p className="mt-6 font-display text-xl leading-snug font-bold text-ink sm:text-2xl">
              {SITE.tagline}
            </p>
            <p className="mt-1 text-ink-soft">{SITE.promoter}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cadastro" className={buttonClass("brand", "px-6 py-3 text-base")}>
                Garantir minha inscrição <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#programacao" className={buttonClass("secondary", "px-6 py-3 text-base")}>
                Ver programação
              </a>
            </div>
            <SocialLinks className="mt-4" />
          </div>
        </section>

        <section aria-label="Sobre o treinamento" className="mx-auto max-w-6xl px-5 py-10">
          <ul className="grid gap-4 md:grid-cols-3">
            {PILLARS.map(({ title, text, Icon }) => (
              <li key={title} className="flex gap-4 rounded-3xl bg-white p-5 ring-1 ring-line">
                <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#f1e6fb] text-violet">
                  <Icon className="size-8" aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-base font-extrabold tracking-wide text-[#7b3fb8] uppercase">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-ink">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={<SectionsSkeleton />}>
          <ProgramAndSpeakers />
        </Suspense>

        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-10">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Como funciona
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map(({ title, text, Icon }, i) => (
              <li key={title} className="rounded-3xl bg-white p-6 ring-1 ring-line">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-violet/10 text-violet">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-mono text-sm font-semibold text-ink-soft/60">
                    Passo {i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="px-5 pb-16">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-night px-8 py-12 text-white sm:px-12">
            <div
              aria-hidden
              className="absolute -top-24 -right-24 size-96 rounded-full bg-violet/50 blur-3xl"
            />
            <div aria-hidden className="absolute inset-0 pixel-grid opacity-50" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div>
                <h2 className="font-display text-3xl font-extrabold">Sua vaga é gratuita.</h2>
                <p className="mt-2 text-white/70">
                  Crie a conta e faça o check-in na próxima aula.
                </p>
              </div>
              <Link href="/cadastro" className={buttonClass("brand", "px-6 py-3 text-base")}>
                Inscrever-se agora <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-line px-5 py-8 text-center text-sm text-ink-soft">
        {SITE.name} · {SITE.promoter} ·{" "}
        <a
          href={SITE.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-violet hover:underline"
        >
          {SITE.instagram.handle}
        </a>
      </footer>
    </div>
  );
}

async function ProgramAndSpeakers() {
  const { program, speakers } = await getPublicSite();
  return (
    <>
      <section id="programacao" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Programação
          </h2>
          <Link href="/cadastro" className="text-sm font-semibold text-violet hover:underline">
            Inscreva-se para receber os links
          </Link>
        </div>
        {program.length === 0 ? (
          <p className="mt-6 rounded-3xl bg-white p-8 text-ink-soft ring-1 ring-line">
            A próxima programação sai em breve. Crie sua conta para ser avisada.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {program.map((e) => (
              <li key={e.id} className="flex gap-5 rounded-3xl bg-white p-5 ring-1 ring-line">
                <DateTile date={e.startsAt} className="w-[4.5rem]" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg leading-snug font-bold">{e.title}</h3>
                  <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-ink-soft">
                    <span>
                      {formatTime(e.startsAt)}–{formatTime(e.endsAt)}
                    </span>
                    {e.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden /> {e.location}
                      </span>
                    )}
                  </p>
                  {e.speakers.length > 0 && (
                    <div className="mt-3 text-sm font-medium text-ink">
                      <SpeakerChips speakers={e.speakers} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {speakers.length > 0 && (
        <section id="palestrantes" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-10">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Palestrantes
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {speakers.map((s) => (
              <li key={s.id}>
                <SpeakerCard speaker={s} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function SectionsSkeleton() {
  return (
    <div
      className="mx-auto max-w-6xl animate-pulse px-5 py-16"
      aria-busy="true"
      aria-label="Carregando programação"
    >
      <div className="h-9 w-56 rounded-lg bg-line/70" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="h-28 rounded-3xl bg-white" />
        <div className="h-28 rounded-3xl bg-white" />
      </div>
    </div>
  );
}
