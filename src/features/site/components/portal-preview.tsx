import { Check, Gift, MessagesSquare, Play, Star } from "lucide-react";

/**
 * Miniaturas do portal para a seção "O que você encontra": cada uma lembra a tela de verdade.
 * Puramente decorativas.
 */

export function RecordingPreview() {
  return (
    <div aria-hidden className="relative aspect-video overflow-hidden rounded-2xl bg-night">
      <div className="absolute inset-0 pixel-grid opacity-60" />
      <div className="absolute -top-10 -right-10 size-40 rounded-full bg-violet/50 blur-2xl" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid size-14 place-items-center rounded-full bg-white/95 text-violet shadow-glow">
          <Play className="ml-0.5 size-6 fill-current" />
        </span>
      </div>
      <div className="absolute inset-x-4 bottom-4">
        <div className="h-1 rounded-full bg-white/20">
          <div className="h-1 w-2/5 rounded-full bg-linear-90 from-iris to-orchid" />
        </div>
        <p className="mt-2 text-xs font-semibold text-white/80">Aula 3 · Filtros e convolução</p>
      </div>
    </div>
  );
}

export function TasksPreview() {
  const items = [
    { t: "Histograma de uma imagem", done: true },
    { t: "Detecção de bordas com Canny", done: true },
    { t: "Segmentação por limiar", done: false },
  ];
  return (
    <ul aria-hidden className="space-y-2">
      {items.map((i) => (
        <li key={i.t} className="flex items-center gap-3 rounded-xl bg-mist px-3 py-2.5 text-sm">
          <span
            className={
              i.done
                ? "grid size-5 place-items-center rounded-full bg-success text-white"
                : "size-5 rounded-full border-2 border-line bg-white"
            }
          >
            {i.done && <Check className="size-3" />}
          </span>
          <span className={i.done ? "text-ink-soft line-through" : "font-medium"}>{i.t}</span>
        </li>
      ))}
    </ul>
  );
}

export function RankingPreview() {
  const bars = [
    { h: "h-16", n: "2º", c: "bg-[#c0c4d6]" },
    { h: "h-24", n: "1º", c: "bg-gold" },
    { h: "h-12", n: "3º", c: "bg-[#d08b5b]" },
  ];
  return (
    <div aria-hidden className="flex h-32 items-end justify-center gap-3">
      {bars.map((b) => (
        <div key={b.n} className="flex w-14 flex-col items-center gap-2">
          <span className="size-8 rounded-full bg-linear-135 from-iris to-orchid ring-2 ring-white" />
          <div
            className={`${b.h} flex w-full items-start justify-center rounded-t-xl ${b.c} pt-1.5`}
          >
            <span className="font-display text-xs font-extrabold text-night">{b.n}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CommunityPreview() {
  return (
    <div aria-hidden className="space-y-2 text-sm">
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-mist px-3 py-2">
        Alguém tem material bom de OpenCV? 👀
      </div>
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-violet px-3 py-2 text-white">
        Deixei o link no post de insights!
      </div>
      <div className="flex items-center gap-1.5 text-xs text-ink-soft">
        <MessagesSquare className="size-3.5" /> 12 respostas
      </div>
    </div>
  );
}

export function RafflePreview() {
  return (
    <div
      aria-hidden
      className="relative overflow-hidden rounded-2xl bg-linear-120 from-iris via-violet to-orchid p-4 text-white"
    >
      <Gift className="size-6 text-gold" />
      <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-white/80 uppercase">Sorteio</p>
      <p className="font-display font-bold">Kit de livros de engenharia</p>
      <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-xs">
        <Star className="size-3 fill-gold text-gold" /> Concorre com 50+ pontos
      </p>
    </div>
  );
}
