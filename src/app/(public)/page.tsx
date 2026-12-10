import { ArrowRight, ArrowUpRight, Code2, MapPin, Sparkles, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/ui/avatar";
import { BrandArt, Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";
import { ProfileLinks } from "@/features/profile/components/profile-links";
import { RetinaField } from "@/features/site/components/retina-field";
import { InstagramIcon, WhatsappIcon } from "@/features/site/components/social-links";
import { SITE } from "@/features/site/config";
import { getPublicSite } from "@/features/site/queries";
import { SpeakerChips } from "@/features/speakers/components/speaker-card";
import { APP_TIMEZONE, formatTime } from "@/lib/dates";
import shotPainel from "../../../public/site/portal-painel.webp";
import shotRanking from "../../../public/site/portal-ranking.webp";

const SPECS = [
  { label: "Formato", value: "Aulas práticas com especialistas" },
  { label: "Área", value: "Visão computacional e PDI" },
  { label: "Para quem", value: "Mulheres de Elétrica, Computação e correlatos" },
  { label: "Realização", value: "IEEE WIE · Grupo WATTS" },
];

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

const FEATURES = [
  {
    title: "Gravações e slides",
    text: "Cada aula fica gravada na página dela, com os materiais para baixar.",
  },
  {
    title: "Check-in e pontos",
    text: "Digite o código mostrado na aula. Presenças e atividades viram pontos.",
  },
  {
    title: "Atividades",
    text: "Exercícios práticos entregues pelo portal, com correção da organização.",
  },
  {
    title: "Perguntas às palestrantes",
    text: "Pergunte na página da aula e receba a resposta ali mesmo.",
  },
  {
    title: "Certificado",
    text: "Com as presenças exigidas, você baixa o certificado com código de verificação.",
  },
];

const FAQ = [
  { q: "Quem pode participar?", a: SITE.audience },
  {
    q: "Como eu marco presença?",
    a: "Na aula, a organização mostra um código. Você digita o código na página da aula, no portal, e ganha os pontos da presença.",
  },
  {
    q: "Perdi uma aula. E agora?",
    a: "A gravação e os slides ficam na página da aula depois do evento. Você assiste quando quiser.",
  },
  {
    q: "Como recebo o certificado?",
    a: "Ao fim do treinamento, a organização libera o certificado no portal. Quem tem as presenças exigidas baixa o PDF.",
  },
  {
    q: "Onde fico sabendo das novidades?",
    a: `No grupo de WhatsApp do evento e no Instagram ${SITE.instagram.handle}.`,
  },
];

const month = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, month: "short" });
const day = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, day: "2-digit" });
const weekday = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, weekday: "long" });

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-ink-soft uppercase">
      {children}
    </p>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-ink">
      <header className="sticky top-0 z-30 border-b border-ink/8 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Logo />
          <nav
            aria-label="Seções"
            className="hidden items-center gap-8 text-sm text-ink-soft md:flex"
          >
            <a href="#sobre" className="hover:text-ink">
              Sobre
            </a>
            <a href="#programacao" className="hover:text-ink">
              Programação
            </a>
            <a href="#portal" className="hover:text-ink">
              O portal
            </a>
            <a href="#duvidas" className="hover:text-ink">
              Dúvidas
            </a>
          </nav>
          <div className="flex items-center gap-1">
            <Link href="/entrar" className={buttonClass("ghost", "hidden sm:inline-flex")}>
              Entrar
            </Link>
            <Link href="/cadastro" className={buttonClass("primary")}>
              Inscrever-se
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Abertura com o campo de pixels interativo ao fundo */}
        <section className="relative overflow-hidden border-b border-ink/8">
          <RetinaField className="absolute inset-0" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-16 pb-14 lg:grid-cols-[1.1fr_1fr] lg:pt-24 lg:pb-20">
            <div>
              <Label>{SITE.promoter}</Label>
              <h1 className="mt-6 font-display leading-[0.88] font-black tracking-[-0.035em]">
                <span className="block text-5xl sm:text-6xl">O WIE</span>
                <span className="block brand-gradient-text text-7xl sm:text-[7.25rem]">VISION</span>
                <span className="block text-5xl sm:text-[5rem]">ACADEMY</span>
              </h1>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-ink-soft">
                <span className="text-ink">{SITE.tagline}.</span> Aulas com especialistas,
                gravações, atividades e uma comunidade de mulheres na engenharia.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href="/cadastro" className={buttonClass("primary", "px-6 py-3.5 text-base")}>
                  Garantir minha inscrição <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a
                  href={SITE.whatsappGroup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
                >
                  <WhatsappIcon className="size-4 text-[#25d366]" /> Entrar no grupo do evento
                  <ArrowUpRight
                    className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                </a>
              </div>
            </div>
            <BrandArt priority className="mx-auto h-auto w-full max-w-lg" />
          </div>

          <dl className="relative mx-auto grid max-w-6xl grid-cols-2 border-t border-ink/8 bg-white/70 backdrop-blur-sm lg:grid-cols-4">
            {SPECS.map((s, i) => (
              <div
                key={s.label}
                className={`px-5 py-5 ${i > 0 ? "lg:border-l lg:border-ink/8" : ""} ${i % 2 ? "border-l border-ink/8" : ""}`}
              >
                <dt className="font-mono text-[10px] tracking-[0.2em] text-ink-soft uppercase">
                  {s.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Sobre */}
        <section
          id="sobre"
          className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-5 py-24 lg:grid-cols-[1fr_1.15fr]"
        >
          <div>
            <Label>Sobre o treinamento</Label>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.025em] sm:text-5xl">
              Visão computacional na prática, feita por mulheres.
            </h2>
          </div>
          <ul className="divide-y divide-ink/8 border-y border-ink/8">
            {PILLARS.map(({ title, text, Icon }) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-4 py-7">
                <Icon className="mt-0.5 size-6 text-violet" aria-hidden />
                <div>
                  <h3 className="font-display text-lg font-bold">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={<SectionsSkeleton />}>
          <ProgramAndSpeakers />
        </Suspense>

        {/* O portal, com capturas reais */}
        <section id="portal" className="scroll-mt-20 border-y border-ink/8 bg-mist">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 lg:grid-cols-[1fr_1.6fr] lg:items-center">
            <div>
              <Label>O portal</Label>
              <h2 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.025em]">
                Tudo do treinamento num só lugar.
              </h2>
              <ul className="mt-10 space-y-6">
                {FEATURES.map((f) => (
                  <li key={f.title} className="border-l-2 border-violet/30 pl-4">
                    <p className="font-semibold">{f.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{f.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <BrowserFrame>
                <Image
                  src={shotPainel}
                  alt="Tela inicial do portal com o próximo evento, pontos e materiais"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 680px, 95vw"
                />
              </BrowserFrame>
              <div className="absolute -bottom-10 -left-6 hidden w-[46%] lg:block">
                <BrowserFrame>
                  <Image
                    src={shotRanking}
                    alt="Ranking com pódio das participantes"
                    placeholder="blur"
                    sizes="320px"
                  />
                </BrowserFrame>
              </div>
            </div>
          </div>
        </section>

        {/* Dúvidas */}
        <section
          id="duvidas"
          className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-5 py-24 lg:grid-cols-[1fr_1.4fr]"
        >
          <div>
            <Label>Dúvidas</Label>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.025em]">
              Perguntas frequentes
            </h2>
            <p className="mt-4 text-ink-soft">
              Ficou alguma dúvida? Fale com a organização no{" "}
              <a
                href={SITE.whatsappGroup}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
              >
                grupo do WhatsApp
              </a>
              .
            </p>
          </div>
          <div className="divide-y divide-ink/8 border-y border-ink/8">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span aria-hidden className="relative size-3.5 shrink-0">
                    <span className="absolute top-1/2 left-0 h-px w-3.5 bg-ink" />
                    <span className="absolute top-0 left-1/2 h-3.5 w-px bg-ink transition group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Chamada final */}
        <section className="relative overflow-hidden bg-night text-white">
          <RetinaField className="absolute inset-0 opacity-60" cell={26} />
          <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-5 py-20">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] tracking-[0.2em] text-white/60 uppercase">
                Inscrições abertas
              </p>
              <h2 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.025em] sm:text-5xl">
                Entre no grupo e participe.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/cadastro" className={buttonClass("light", "px-6 py-3.5 text-base")}>
                Criar minha conta <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href={SITE.whatsappGroup}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("glass", "px-6 py-3.5 text-base")}
              >
                <WhatsappIcon className="size-4" /> Grupo do WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-10 text-sm text-ink-soft">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden sm:inline">{SITE.promoter}</span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href={SITE.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-ink"
            >
              <InstagramIcon className="size-4" /> {SITE.instagram.handle}
            </a>
            <Link href="/entrar" className="hover:text-ink">
              Entrar no portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function BrowserFrame({ children }: { children: React.ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-[0_30px_60px_-30px_rgb(27_30_92/0.35)]">
      <div
        aria-hidden
        className="flex items-center gap-1.5 border-b border-ink/8 bg-mist px-3 py-2"
      >
        <span className="size-2.5 rounded-full bg-ink/15" />
        <span className="size-2.5 rounded-full bg-ink/15" />
        <span className="size-2.5 rounded-full bg-ink/15" />
      </div>
      {children}
    </figure>
  );
}

async function ProgramAndSpeakers() {
  const { program, speakers } = await getPublicSite();
  return (
    <>
      <section id="programacao" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
          <div>
            <Label>Programação</Label>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.025em] sm:text-5xl">
              Próximas aulas
            </h2>
          </div>
          <Link
            href="/cadastro"
            className="text-sm font-semibold underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
          >
            Inscreva-se para receber os links
          </Link>
        </div>
        {program.length === 0 ? (
          <p className="py-10 text-ink-soft">
            A próxima programação sai em breve. Entre no grupo para ser avisada.
          </p>
        ) : (
          <ol className="divide-y divide-ink/8">
            {program.map((e) => (
              <li
                key={e.id}
                className="group grid grid-cols-[4.5rem_1fr] items-center gap-6 py-7 sm:grid-cols-[7rem_1fr_auto]"
              >
                <div>
                  <p className="font-display text-5xl leading-none font-black tracking-[-0.04em] transition group-hover:text-violet">
                    {day.format(e.startsAt)}
                  </p>
                  <p className="mt-1 font-mono text-[11px] tracking-[0.15em] text-ink-soft uppercase">
                    {month.format(e.startsAt).replace(".", "")} ·{" "}
                    {weekday.format(e.startsAt).slice(0, 3)}
                  </p>
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold sm:text-2xl">{e.title}</h3>
                  <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
                    <span className="font-mono">
                      {formatTime(e.startsAt)}–{formatTime(e.endsAt)}
                    </span>
                    {e.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden /> {e.location}
                      </span>
                    )}
                  </p>
                </div>
                {e.speakers.length > 0 && (
                  <div className="col-start-2 text-sm font-semibold sm:col-start-3">
                    <SpeakerChips speakers={e.speakers} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {speakers.length > 0 && (
        <section id="palestrantes" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
          <div className="border-b border-ink pb-5">
            <Label>Palestrantes</Label>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.025em] sm:text-5xl">
              Quem ensina
            </h2>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {speakers.map((s) => (
              <li key={s.id}>
                <Avatar
                  name={s.name}
                  userId={s.id}
                  photo={s.avatarKey}
                  size="2xl"
                  className="rounded-2xl"
                />
                <h3 className="mt-5 font-display text-lg font-bold">{s.name}</h3>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {s.headline ?? s.course ?? "Palestrante"}
                </p>
                <div className="mt-3">
                  <ProfileLinks profile={s} size="sm" />
                </div>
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
      className="mx-auto max-w-6xl animate-pulse px-5 pb-24"
      aria-busy="true"
      aria-label="Carregando programação"
    >
      <div className="h-12 w-72 rounded bg-mist" />
      <div className="mt-8 space-y-6">
        <div className="h-20 rounded bg-mist" />
        <div className="h-20 rounded bg-mist" />
      </div>
    </div>
  );
}
