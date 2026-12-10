import { ArrowRight, ChevronDown, Code2, MapPin, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BrandArt, Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";
import { CircuitLines, PixelField } from "@/features/site/components/decor";
import {
  CommunityPreview,
  RafflePreview,
  RankingPreview,
  RecordingPreview,
  TasksPreview,
} from "@/features/site/components/portal-preview";
import { InstagramIcon, SocialLinks, WhatsappIcon } from "@/features/site/components/social-links";
import { SITE } from "@/features/site/config";
import { getPublicSite } from "@/features/site/queries";
import { SpeakerChips } from "@/features/speakers/components/speaker-card";
import { Avatar } from "@/components/ui/avatar";
import { ProfileLinks } from "@/features/profile/components/profile-links";
import { APP_TIMEZONE, formatTime } from "@/lib/dates";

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

const TOPICS = [
  "Visão computacional",
  "Processamento digital de imagens",
  "Filtros e convolução",
  "Segmentação",
  "Detecção de bordas",
  "OpenCV",
  "Python",
  "Mentoria",
  "Liderança feminina",
];

const FAQ = [
  { q: "Quem pode participar?", a: SITE.audience },
  {
    q: "Como eu marco presença?",
    a: "Na aula, a organização mostra um código. Você digita o código na página da aula, no portal, e ganha os pontos da presença.",
  },
  {
    q: "Perdi uma aula. E agora?",
    a: "A gravação e os slides ficam na página da aula depois do evento. Você pode assistir quando quiser.",
  },
  {
    q: "Para que servem os pontos?",
    a: "Presenças e atividades aprovadas dão pontos. Eles colocam você no ranking e liberam a participação nos sorteios de prêmios.",
  },
  {
    q: "Onde fico sabendo das novidades?",
    a: `No grupo de WhatsApp do evento e no Instagram ${SITE.instagram.handle}.`,
  },
];

const month = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, month: "short" });
const day = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, day: "2-digit" });
const weekday = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, weekday: "long" });

function Eyebrow({
  children,
  tone = "light",
}: {
  children: React.ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <p
      className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.22em] uppercase ${tone === "light" ? "text-violet" : "text-gold"}`}
    >
      <span aria-hidden className="h-px w-8 bg-linear-90 from-iris to-orchid" />
      {children}
    </p>
  );
}

export default function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <PixelField className="pointer-events-none absolute top-0 right-0 w-56 opacity-80 sm:w-72" />
      <CircuitLines className="pointer-events-none absolute top-[36rem] left-0 hidden w-44 lg:block" />

      <header className="sticky top-0 z-30 border-b border-transparent bg-white/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
          <Logo />
          <nav
            aria-label="Seções"
            className="hidden items-center gap-8 text-sm font-semibold text-ink-soft md:flex"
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
          <div className="flex items-center gap-2">
            <Link href="/entrar" className={buttonClass("ghost", "hidden sm:inline-flex")}>
              Entrar
            </Link>
            <Link href="/cadastro" className={buttonClass("primary")}>
              Inscrever-se
            </Link>
          </div>
        </div>
      </header>

      <main className="relative">
        {/* Hero */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-24">
          <div>
            <Eyebrow>{SITE.promoter}</Eyebrow>
            <h1 className="mt-6 font-display leading-[0.9] font-black tracking-[-0.03em] text-ink">
              <span className="block text-5xl sm:text-6xl">O WIE</span>
              <span className="block brand-gradient-text text-7xl sm:text-[7rem]">VISION</span>
              <span className="block text-5xl sm:text-[4.9rem]">ACADEMY</span>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">{SITE.tagline}.</strong> Aulas com
              especialistas, gravações, atividades práticas e uma comunidade de mulheres na
              engenharia.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/cadastro" className={buttonClass("brand", "px-7 py-3.5 text-base")}>
                Garantir minha inscrição <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href={SITE.whatsappGroup}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("secondary", "px-6 py-3.5 text-base")}
              >
                <WhatsappIcon className="size-4 text-[#25d366]" /> Entrar no grupo
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto aspect-square w-full max-w-[34rem] rounded-[2.5rem] bg-night p-8 shadow-glow">
              <div
                aria-hidden
                className="absolute inset-0 rounded-[2.5rem] pixel-grid opacity-60"
              />
              <div aria-hidden className="absolute inset-10 rounded-full border border-white/10" />
              <div aria-hidden className="absolute inset-20 rounded-full border border-white/10" />
              <div
                aria-hidden
                className="absolute top-1/2 left-1/2 size-80 -translate-1/2 rounded-full bg-violet/45 blur-3xl"
              />
              <div
                aria-hidden
                className="absolute top-1/2 left-1/2 size-64 -translate-1/2 rounded-full bg-white/85 blur-2xl"
              />
              <BrandArt
                priority
                className="relative top-1/2 h-auto w-full -translate-y-1/2 drop-shadow-2xl"
              />
            </div>
            <span className="absolute top-8 -left-2 animate-float rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-lift ring-1 ring-line sm:-left-6">
              👁️ Visão computacional
            </span>
            <span className="absolute right-2 bottom-24 animate-float rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-lift ring-1 ring-line [animation-delay:-3s] sm:-right-3">
              🧠 Processamento de imagens
            </span>
            <Suspense fallback={null}>
              <NextClassChip />
            </Suspense>
          </div>
        </section>

        {/* Faixa de temas */}
        <div aria-hidden className="relative overflow-hidden border-y border-line bg-mist py-5">
          <div className="flex w-max animate-marquee gap-10 pr-10">
            {[...TOPICS, ...TOPICS].map((t, i) => (
              <span
                key={i}
                className="flex items-center gap-10 font-display text-lg font-bold whitespace-nowrap text-ink/80"
              >
                {t}
                <span className="size-2 rotate-45 rounded-[2px] bg-linear-135 from-iris to-orchid" />
              </span>
            ))}
          </div>
        </div>

        {/* Sobre */}
        <section id="sobre" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
          <div className="max-w-2xl">
            <Eyebrow>Sobre o treinamento</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              Visão computacional na prática, feito por mulheres.
            </h2>
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {PILLARS.map(({ title, text, Icon }) => (
              <li
                key={title}
                className="group rounded-3xl border border-line bg-white p-7 shadow-soft transition hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-[#f1e6fb] text-violet transition group-hover:bg-violet group-hover:text-white">
                  <Icon className="size-7" aria-hidden />
                </span>
                <h3 className="mt-6 font-display text-sm font-extrabold tracking-[0.12em] text-[#7b3fb8] uppercase">
                  {title}
                </h3>
                <p className="mt-2 leading-relaxed text-ink">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={<SectionsSkeleton />}>
          <ProgramAndSpeakers />
        </Suspense>

        {/* O portal */}
        <section id="portal" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
          <div className="max-w-2xl">
            <Eyebrow>O portal</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              Tudo do treinamento num só lugar.
            </h2>
            <p className="mt-4 text-lg text-ink-soft">
              Com a sua conta, você acompanha cada aula do começo ao fim, e cada participação conta
              pontos.
            </p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-6">
            <Bento
              className="lg:col-span-4"
              title="Gravações e slides"
              text="Perdeu a aula? Assista de novo e baixe o material na página dela."
            >
              <RecordingPreview />
            </Bento>
            <Bento
              className="lg:col-span-2"
              title="Ranking"
              text="Presenças e atividades viram pontos."
            >
              <RankingPreview />
            </Bento>
            <Bento
              className="lg:col-span-2"
              title="Atividades"
              text="Exercícios práticos com correção da organização."
            >
              <TasksPreview />
            </Bento>
            <Bento
              className="lg:col-span-2"
              title="Comunidade"
              text="Insights, vagas e troca de LinkedIn."
            >
              <CommunityPreview />
            </Bento>
            <Bento
              className="lg:col-span-2"
              title="Sorteios"
              text="Quem participa concorre a prêmios."
            >
              <RafflePreview />
            </Bento>
          </div>
        </section>

        {/* Dúvidas */}
        <section
          id="duvidas"
          className="mx-auto grid max-w-6xl scroll-mt-24 gap-10 px-5 py-20 lg:grid-cols-[1fr_1.4fr]"
        >
          <div>
            <Eyebrow>Dúvidas</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.02em]">
              Perguntas frequentes
            </h2>
            <p className="mt-4 text-ink-soft">
              Não achou sua resposta? Chame a organização no grupo do WhatsApp.
            </p>
            <SocialLinks className="mt-6" />
          </div>
          <div className="divide-y divide-line rounded-3xl border border-line bg-white shadow-soft">
            {FAQ.map((f) => (
              <details
                key={f.q}
                className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-bold">
                  {f.q}
                  <ChevronDown
                    className="size-5 shrink-0 text-violet transition group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Chamada final */}
        <section className="px-5 pb-20">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-night px-8 py-16 text-white shadow-glow sm:px-16">
            <div
              aria-hidden
              className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-violet/50 blur-3xl"
            />
            <div
              aria-hidden
              className="absolute -bottom-40 left-10 size-96 rounded-full bg-orchid/30 blur-3xl"
            />
            <div aria-hidden className="absolute inset-0 pixel-grid opacity-60" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <Eyebrow tone="dark">Entre no grupo e participe</Eyebrow>
                <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
                  Sua vaga no WIE Vision Academy está esperando.
                </h2>
                <p className="mt-4 max-w-lg text-white/70">
                  Crie sua conta para acessar as aulas e fazer check-in. Os avisos chegam pelo
                  grupo.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link href="/cadastro" className={buttonClass("brand", "px-7 py-4 text-base")}>
                  Criar minha conta <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a
                  href={SITE.whatsappGroup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("glass", "px-7 py-4 text-base")}
                >
                  <WhatsappIcon className="size-4 text-[#25d366]" /> Entrar no grupo do WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-line bg-mist/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-ink-soft">
              {SITE.tagline}. {SITE.promoter}.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-bold">Evento</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li>
                <a href="#programacao" className="hover:text-violet">
                  Programação
                </a>
              </li>
              <li>
                <a href="#portal" className="hover:text-violet">
                  O portal
                </a>
              </li>
              <li>
                <Link href="/entrar" className="hover:text-violet">
                  Entrar
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-display text-sm font-bold">Acompanhe</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li>
                <a
                  href={SITE.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-violet"
                >
                  <InstagramIcon className="size-4" /> {SITE.instagram.handle}
                </a>
              </li>
              <li>
                <a
                  href={SITE.whatsappGroup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-violet"
                >
                  <WhatsappIcon className="size-4" /> Grupo do WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line py-5 text-center text-xs text-ink-soft">
          IEEE Women in Engineering · {SITE.name}
        </div>
      </footer>
    </div>
  );
}

function Bento({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={`flex flex-col gap-6 rounded-3xl border border-line bg-white p-6 shadow-soft ${className ?? ""}`}
    >
      <div className="flex flex-1 flex-col justify-center">{children}</div>
      <div>
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <p className="mt-1 text-sm text-ink-soft">{text}</p>
      </div>
    </article>
  );
}

async function NextClassChip() {
  const { program } = await getPublicSite();
  const next = program[0];
  if (!next) return null;
  return (
    <a
      href="#programacao"
      className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl bg-white py-3 pr-5 pl-3 shadow-lift ring-1 ring-line transition hover:-translate-y-0.5 sm:left-10"
    >
      <span className="flex w-12 flex-col items-center rounded-xl bg-violet py-1 text-white">
        <span className="font-mono text-[9px] tracking-wider uppercase">
          {month.format(next.startsAt).replace(".", "")}
        </span>
        <span className="font-display text-lg leading-none font-extrabold">
          {day.format(next.startsAt)}
        </span>
      </span>
      <span>
        <span className="block font-mono text-[10px] tracking-[0.2em] text-violet uppercase">
          Próxima aula
        </span>
        <span className="block max-w-52 truncate font-display text-sm font-bold">{next.title}</span>
      </span>
    </a>
  );
}

async function ProgramAndSpeakers() {
  const { program, speakers } = await getPublicSite();
  return (
    <>
      <section id="programacao" className="relative scroll-mt-24 bg-mist/70 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Programação</Eyebrow>
              <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
                Próximas aulas
              </h2>
            </div>
            <Link href="/cadastro" className={buttonClass("secondary")}>
              Inscreva-se para receber os links <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {program.length === 0 ? (
            <p className="mt-10 rounded-3xl border border-line bg-white p-10 text-center text-ink-soft shadow-soft">
              A próxima programação sai em breve. Entre no grupo para ser avisada.
            </p>
          ) : (
            <ol className="mt-12 space-y-4">
              {program.map((e) => (
                <li
                  key={e.id}
                  className="group flex overflow-hidden rounded-3xl border border-line bg-white shadow-soft transition hover:shadow-lift"
                >
                  {/* canhoto do ingresso */}
                  <div className="relative flex w-28 shrink-0 flex-col items-center justify-center bg-linear-160 from-iris via-violet to-orchid py-6 text-white sm:w-36">
                    <span className="font-mono text-xs tracking-[0.2em] uppercase opacity-85">
                      {month.format(e.startsAt).replace(".", "")}
                    </span>
                    <span className="font-display text-5xl leading-none font-black">
                      {day.format(e.startsAt)}
                    </span>
                    <span className="mt-1 text-xs capitalize opacity-85">
                      {weekday.format(e.startsAt).split("-")[0]}
                    </span>
                    <span
                      aria-hidden
                      className="absolute -top-3 -right-3 size-6 rounded-full bg-mist"
                    />
                    <span
                      aria-hidden
                      className="absolute -right-3 -bottom-3 size-6 rounded-full bg-mist"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 border-l-2 border-dashed border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-bold">{e.title}</h3>
                      <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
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
                      <div className="text-sm font-semibold text-ink">
                        <SpeakerChips speakers={e.speakers} />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {speakers.length > 0 && (
        <section id="palestrantes" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
          <Eyebrow>Palestrantes</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
            Quem ensina
          </h2>
          <ul
            className={`mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 ${speakers.length < 4 ? "lg:flex lg:justify-center [&>li]:lg:w-72" : ""}`}
          >
            {speakers.map((s) => (
              <li
                key={s.id}
                className="group rounded-3xl border border-line bg-white p-3 shadow-soft transition hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-linear-135 from-iris/15 via-violet/10 to-orchid/20">
                  <div aria-hidden className="absolute inset-0 pixel-grid opacity-40" />
                  <Avatar
                    name={s.name}
                    userId={s.id}
                    photo={s.avatarKey}
                    size="2xl"
                    className="relative shadow-lift ring-4 ring-white"
                  />
                </div>
                <div className="px-3 pt-4 pb-3">
                  <h3 className="font-display text-lg font-bold">{s.name}</h3>
                  <p className="mt-0.5 text-sm text-ink-soft">
                    {s.headline ?? s.course ?? "Palestrante"}
                  </p>
                  <div className="mt-3">
                    <ProfileLinks profile={s} size="sm" />
                  </div>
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
      className="mx-auto max-w-6xl animate-pulse px-5 py-20"
      aria-busy="true"
      aria-label="Carregando programação"
    >
      <div className="h-10 w-72 rounded-lg bg-line/70" />
      <div className="mt-10 space-y-4">
        <div className="h-28 rounded-3xl bg-mist" />
        <div className="h-28 rounded-3xl bg-mist" />
      </div>
    </div>
  );
}
