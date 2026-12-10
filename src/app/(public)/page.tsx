import Link from "next/link";
import { Logo } from "@/components/logo";
import { buttonClass } from "@/components/ui/button";

const features = [
  {
    title: "Agenda e calendário",
    text: "Todos os eventos do WIE com data, local e link, para você não perder nenhum.",
  },
  {
    title: "Materiais das aulas",
    text: "Slides, gravações e documentos ficam no evento depois que ele acontece.",
  },
  {
    title: "Pontuação",
    text: "Faça check-in nos eventos com o código da aula e acompanhe seus pontos.",
  },
  {
    title: "Comunidade",
    text: "Compartilhe insights, oportunidades e troque LinkedIn com as outras participantes.",
  },
  {
    title: "Sorteios",
    text: "A organização sorteia prêmios entre as participantes, e o resultado fica no portal.",
  },
];

export default function HomePage() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <Link href="/entrar" className={buttonClass("secondary")}>
          Entrar
        </Link>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 sm:px-6">
        <section className="py-16 sm:py-24">
          <p className="text-violet font-mono text-xs tracking-[0.25em] uppercase">
            IEEE Women in Engineering
          </p>
          <h1 className="font-display mt-4 max-w-3xl text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-7xl">
            Engenharia se aprende <span className="brand-gradient-text">junto.</span>
          </h1>
          <p className="text-ink-soft mt-6 max-w-xl text-lg">
            O portal da WIE Vision Academy reúne a agenda dos eventos, os materiais das aulas, a sua
            pontuação e a comunidade das participantes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cadastro" className={buttonClass("primary", "px-6 py-3")}>
              Criar minha conta
            </Link>
            <Link href="/entrar" className={buttonClass("secondary", "px-6 py-3")}>
              Já tenho conta
            </Link>
          </div>
        </section>
        <section
          aria-label="O que tem no portal"
          className="border-line bg-line grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-5"
        >
          {features.map((f) => (
            <div key={f.title} className="bg-white p-6">
              <h2 className="font-display text-lg font-bold">{f.title}</h2>
              <p className="text-ink-soft mt-2 text-sm">{f.text}</p>
            </div>
          ))}
        </section>
      </main>
    </>
  );
}
