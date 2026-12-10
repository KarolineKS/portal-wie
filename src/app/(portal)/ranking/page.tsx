import { Crown, Star, Trophy } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { getRanking } from "@/features/points/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Ranking" };

type Row = Awaited<ReturnType<typeof getRanking>>[number] & { position: number };

/** Empates dividem a mesma posição (1, 2, 2, 4…). */
function withPositions(rows: Awaited<ReturnType<typeof getRanking>>): Row[] {
  return rows.map((r) => ({ ...r, position: rows.filter((o) => o.total > r.total).length + 1 }));
}

const PODIUM = {
  1: { height: "h-36", ring: "ring-gold", medal: "bg-gold text-night", label: "1º" },
  2: { height: "h-28", ring: "ring-[#c0c4d6]", medal: "bg-[#c0c4d6] text-night", label: "2º" },
  3: { height: "h-20", ring: "ring-[#d08b5b]", medal: "bg-[#d08b5b] text-white", label: "3º" },
} as const;

export default async function RankingPage() {
  const user = await requireUser();
  const ranking = withPositions(await getRanking());
  const scored = ranking.filter((r) => r.total > 0);
  const top = scored.slice(0, 3);
  const me = ranking.find((r) => r.id === user.id);

  return (
    <>
      <PageHeader
        eyebrow="Pontuação"
        title="Ranking"
        description="Pontos vêm do check-in nas aulas e de atividades lançadas pela organização. Quem pontua concorre aos sorteios."
      />

      {me && (
        <div className="mb-8 flex items-center gap-4 rounded-2xl border border-violet/30 bg-violet/5 p-4">
          <Avatar name={me.name} userId={me.id} photo={me.avatarKey} size="lg" />
          <div className="flex-1">
            <p className="text-sm text-ink-soft">Sua posição</p>
            <p className="font-display text-2xl font-extrabold">
              {me.total > 0 ? `${me.position}º lugar` : "Ainda sem pontos"}
            </p>
          </div>
          <p className="flex items-center gap-1.5 font-display text-2xl font-extrabold">
            {me.total} <Star className="size-5 fill-gold text-gold" aria-hidden />
          </p>
        </div>
      )}

      {scored.length === 0 ? (
        <EmptyState title="Ninguém pontuou ainda" icon={<Trophy className="size-6" />}>
          O primeiro check-in numa aula já coloca alguém no topo.
        </EmptyState>
      ) : (
        <>
          <section
            aria-label="Pódio"
            className="relative mb-8 overflow-hidden rounded-3xl bg-night px-4 pt-10 text-white"
          >
            <div
              aria-hidden
              className="absolute -top-20 left-1/2 size-96 -translate-x-1/2 rounded-full bg-violet/40 blur-3xl"
            />
            <ol className="relative mx-auto grid max-w-2xl grid-cols-3 items-end gap-3">
              {[top[1], top[0], top[2]].map((r, i) =>
                r ? (
                  <li key={r.id} className="flex flex-col items-center text-center">
                    {r.position === 1 && (
                      <Crown className="mb-1 size-7 fill-gold text-gold" aria-hidden />
                    )}
                    <Avatar
                      name={r.name}
                      userId={r.id}
                      photo={r.avatarKey}
                      size={r.position === 1 ? "xl" : "lg"}
                      className={cn(
                        "ring-4",
                        PODIUM[r.position as 1 | 2 | 3]?.ring ?? "ring-white/20",
                      )}
                    />
                    <Link
                      href={`/participantes/${r.id}`}
                      className="mt-3 line-clamp-2 font-display text-sm font-bold hover:underline sm:text-base"
                    >
                      {r.name}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-gold">
                      <Star className="size-3.5 fill-current" aria-hidden /> {r.total}
                    </p>
                    <div
                      className={cn(
                        "mt-3 flex w-full items-start justify-center rounded-t-2xl bg-white/10 pt-3",
                        PODIUM[r.position as 1 | 2 | 3]?.height ?? "h-16",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 place-items-center rounded-full font-display font-extrabold",
                          PODIUM[r.position as 1 | 2 | 3]?.medal ?? "bg-white/20",
                        )}
                      >
                        {r.position}º
                      </span>
                    </div>
                  </li>
                ) : (
                  <li key={`vazio-${i}`} />
                ),
              )}
            </ol>
          </section>

          <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            {ranking.map((row) => (
              <li
                key={row.id}
                className={cn(
                  "flex items-center gap-4 px-4 py-3",
                  row.id === user.id && "bg-violet/5",
                )}
              >
                <span
                  className={cn(
                    "w-8 text-center font-display font-extrabold",
                    row.total > 0 && row.position <= 3 ? "text-[#8a6614]" : "text-ink-soft",
                  )}
                >
                  {row.total > 0 ? `${row.position}º` : "—"}
                </span>
                <Avatar name={row.name} userId={row.id} photo={row.avatarKey} size="md" />
                <Link
                  href={`/participantes/${row.id}`}
                  className="min-w-0 flex-1 hover:text-violet"
                >
                  <span className="block truncate font-semibold">
                    {row.name}
                    {row.id === user.id && <span className="text-violet"> (você)</span>}
                  </span>
                  {row.course && (
                    <span className="block truncate text-xs text-ink-soft">{row.course}</span>
                  )}
                </Link>
                <span className="flex items-center gap-1 font-mono font-semibold">
                  {row.total} <Star className="size-3.5 fill-gold text-gold" aria-hidden />
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
