import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Barlow_Semi_Condensed } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";
import { ProfileLinks } from "@/features/profile/components/profile-links";
import { ChannelStage } from "@/features/site/components/channel-stage";
import { ImageLab } from "@/features/site/components/image-lab";
import { ParticipantGuide } from "@/features/site/components/participant-guide";
import "./edition.css";
import { InstagramIcon, WhatsappIcon } from "@/features/site/components/social-links";
import { SITE } from "@/features/site/config";
import { getPublicSite } from "@/features/site/queries";
import { SpeakerChips } from "@/features/speakers/components/speaker-card";
import { getDateFormat } from "@/lib/timezone";

const headings = Barlow_Semi_Condensed({
  weight: "600",
  subsets: ["latin"],
  variable: "--academy-heading",
});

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

export default function HomePage() {
  return (
    <div className={`edition ${headings.variable}`}>
      <header className="edition-header">
        <div className="edition-width edition-header-line">
          <Logo />
          <nav aria-label="Seções da página" className="edition-nav">
            <a href="#sobre">A Academy</a>
            <a href="#programacao">Programação</a>
            <a href="#laboratorio">Laboratório</a>
            <a href="#portal">Guia</a>
          </nav>
          <div className="edition-access">
            <Link href="/entrar">Entrar</Link>
            <Link href="/cadastro" className="edition-signup">
              Inscreva-se <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </header>
      <main>
        <ChannelStage>
          <h1 id="academy-title">Visão computacional na prática</h1>
          <p>
            Aulas e exercícios de processamento de imagens para mulheres de Elétrica, Computação e
            áreas afins.
          </p>
          <div className="cover-actions">
            <Link href="/cadastro">
              Fazer inscrição <ArrowRight aria-hidden size={17} />
            </Link>
            <a href="#programacao">Ver programação</a>
          </div>
          <Suspense fallback={null}>
            <NextClass />
          </Suspense>
        </ChannelStage>
        <section id="sobre" className="about-band" aria-labelledby="about-title">
          <div className="edition-width about-spread">
            <h2 id="about-title" className="edition-title">
              Quem organiza
            </h2>
            <div className="about-copy">
              <p>
                A WIE Vision Academy é uma iniciativa do IEEE Women in Engineering e do Grupo WATTS.
                As especialistas conduzem as aulas e respondem às perguntas das participantes pelo
                portal.
              </p>
            </div>
          </div>
        </section>
        <Suspense fallback={<SectionsSkeleton />}>
          <ProgramAndSpeakers />
        </Suspense>
        <ImageLab />
        <ParticipantGuide />
        <section
          id="duvidas"
          className="edition-width questions-spread"
          aria-labelledby="questions-title"
        >
          <div>
            <h2 className="edition-title" id="questions-title">
              Dúvidas frequentes
            </h2>
            <a
              href={SITE.whatsappGroup}
              target="_blank"
              rel="noopener noreferrer"
              className="questions-contact"
            >
              <WhatsappIcon className="size-4" /> Falar com a organização{" "}
              <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
          <div className="question-list">
            {FAQ.map((f) => (
              <details key={f.q} name="academy-faq">
                <summary>
                  {f.q}
                  <span aria-hidden />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="edition-footer">
        <div className="edition-width">
          <div className="footer-invite">
            <div>
              <h2>Inscrições</h2>
              <p>Crie sua conta para acessar as aulas e entregar os exercícios.</p>
            </div>
            <div>
              <Link href="/cadastro" className={buttonClass("light", "min-h-12")}>
                Criar minha conta <ArrowRight aria-hidden />
              </Link>
              <a href={SITE.whatsappGroup} target="_blank" rel="noopener noreferrer">
                Grupo do WhatsApp <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
          </div>
          <div className="footer-signature">
            <Logo tone="dark" />
            <span>{SITE.promoter}</span>
            <a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer">
              <InstagramIcon className="size-4" />
              {SITE.instagram.handle}
            </a>
            <Link href="/entrar">Entrar no portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

async function NextClass() {
  const df = await getDateFormat();
  const { program } = await getPublicSite();
  const next = program[0];
  if (!next) return null;
  return (
    <a
      href="#programacao"
      className="group mt-6 flex items-center gap-5 border-t border-line-strong pt-4 hover:border-violet"
    >
      <span className="font-display text-3xl font-extrabold tracking-[-0.03em] whitespace-nowrap">
        {df.day(next.startsAt)} {df.monthShort(next.startsAt)}
      </span>
      <span className="min-w-0 text-sm">
        <span className="block text-ink-soft">Próxima aula</span>
        <span className="block truncate font-medium group-hover:underline">{next.title}</span>
      </span>
    </a>
  );
}

async function ProgramAndSpeakers() {
  const df = await getDateFormat();
  const { program, speakers } = await getPublicSite();
  return (
    <>
      <section id="programacao" className="agenda-band" aria-labelledby="agenda-title">
        <div className="edition-width agenda-spread">
          <div className="agenda-index">
            <h2 id="agenda-title" className="edition-title">
              Agenda de aulas
            </h2>
            {program.length > 0 && (
              <Link href="/cadastro" className="agenda-link">
                Receber os links das aulas <ArrowUpRight aria-hidden size={16} />
              </Link>
            )}
          </div>
          {program.length === 0 ? (
            <div className="agenda-empty">
              <h3>Novas datas em breve.</h3>
              <p>A organização avisa o grupo do evento quando uma aula é marcada.</p>
              <a
                href={SITE.whatsappGroup}
                target="_blank"
                rel="noopener noreferrer"
                className="agenda-link"
              >
                Acompanhar pelo WhatsApp <ArrowUpRight aria-hidden size={16} />
              </a>
            </div>
          ) : (
            <ol className="agenda-rows">
              {program.map((e) => (
                <li
                  key={e.id}
                  className="grid grid-cols-[5.5rem_1fr] items-center gap-x-6 gap-y-2 py-6 sm:grid-cols-[9rem_1fr_auto]"
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-display text-4xl leading-none font-extrabold tracking-[-0.04em]">
                        {df.day(e.startsAt)}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {df.monthShort(e.startsAt)} · {df.weekday(e.startsAt).slice(0, 3)}
                      </p>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.01em] sm:text-2xl">
                      {e.title}
                    </h3>
                    <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
                      <span className="tabular">
                        {df.time(e.startsAt)}–{df.time(e.endsAt)}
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
        </div>
      </section>

      {speakers.length > 0 && (
        <section id="palestrantes" className="edition-width speaker-spread">
          <h2 className="edition-title">Palestrantes</h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {speakers.map((s) => (
              <li key={s.id} className="border-t border-line-strong pt-5">
                <Avatar
                  name={s.name}
                  userId={s.id}
                  photo={s.avatarKey}
                  size="xl"
                  className="rounded-(--radius-card)"
                />
                <h3 className="mt-4 font-display text-lg font-semibold">{s.name}</h3>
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
      className="mx-auto max-w-7xl animate-pulse px-4 py-16 sm:px-6"
      aria-busy="true"
      aria-label="Carregando programação"
    >
      <div className="h-12 w-72 rounded bg-mist" />
      <div className="mt-10 space-y-6">
        <div className="h-20 rounded bg-mist" />
        <div className="h-20 rounded bg-mist" />
      </div>
    </div>
  );
}
