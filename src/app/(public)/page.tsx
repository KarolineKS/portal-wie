import { ArrowRight, CalendarDays, Gift, MessagesSquare, PlayCircle, Trophy } from "lucide-react";
import Link from "next/link";
import { BrandArt, Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";

const features = [
  {
    title: "Agenda e calendário",
    text: "Todos os eventos com data, local e link da sala.",
    Icon: CalendarDays,
  },
  {
    title: "Gravações e materiais",
    text: "Assista à aula de novo e baixe os slides.",
    Icon: PlayCircle,
  },
  {
    title: "Pontos e ranking",
    text: "Faça check-in com o código da aula e suba no ranking.",
    Icon: Trophy,
  },
  {
    title: "Comunidade",
    text: "Insights, vagas e troca de LinkedIn e Lattes.",
    Icon: MessagesSquare,
  },
  { title: "Sorteios", text: "Quem participa concorre a prêmios.", Icon: Gift },
];

export default function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-night text-white">
      <div
        aria-hidden
        className="absolute -top-40 right-[-10%] size-[42rem] rounded-full bg-violet/35 blur-[120px]"
      />
      <div
        aria-hidden
        className="absolute bottom-[-20%] left-[-10%] size-[36rem] rounded-full bg-orchid/20 blur-[120px]"
      />
      <div aria-hidden className="absolute inset-0 pixel-grid opacity-40" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo tone="dark" />
        <Link href="/entrar" className={buttonClass("glass")}>
          Entrar
        </Link>
      </header>

      <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_1fr]">
        <section>
          <p className="font-mono text-xs tracking-[0.25em] text-gold uppercase">
            IEEE Women in Engineering
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] font-extrabold tracking-tight sm:text-7xl">
            Engenharia se aprende <span className="brand-gradient-text">junto.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-white/70">
            O portal da WIE Vision Academy reúne a agenda dos eventos, as gravações e os materiais
            das aulas, o ranking e a comunidade das participantes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cadastro" className={buttonClass("brand", "px-6 py-3 text-base")}>
              Criar minha conta <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/entrar" className={buttonClass("glass", "px-6 py-3 text-base")}>
              Já tenho conta
            </Link>
          </div>
        </section>
        <div className="relative">
          <div aria-hidden className="absolute inset-[15%] rounded-full bg-white/70 blur-3xl" />
          <BrandArt priority className="relative mx-auto h-auto w-full max-w-lg drop-shadow-2xl" />
        </div>
      </main>

      <section
        aria-label="O que tem no portal"
        className="relative mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6"
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {features.map(({ title, text, Icon }) => (
            <li
              key={title}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
            >
              <Icon className="size-6 text-gold" aria-hidden />
              <h2 className="mt-3 font-display font-bold">{title}</h2>
              <p className="mt-1 text-sm text-white/60">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
