import { Trophy } from "lucide-react";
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

export default async function RankingPage() {
  const user = await requireUser();
  const ranking = withPositions(await getRanking());
  const scored = ranking.filter((r) => r.total > 0);
  const top = scored.slice(0, 3);
  const me = ranking.find((r) => r.id === user.id);

  return (
    <>
      <PageHeader
        title="Ranking"
        description="Pontos vêm do check-in nas aulas e de atividades lançadas pela organização. Quem pontua concorre aos sorteios."
      />

      {me && (
        <div className="mb-8 flex items-center gap-4 rounded-(--radius-card) border border-line bg-white p-4">
          <Avatar name={me.name} userId={me.id} photo={me.avatarKey} size="lg" />
          <div className="flex-1">
            <p className="text-sm text-ink-soft">Sua posição</p>
            <p className="font-display text-2xl font-extrabold">
              {me.total > 0 ? `${me.position}º lugar` : "Ainda sem pontos"}
            </p>
          </div>
          <p className="flex items-center gap-1.5 font-display text-2xl font-extrabold">
            <span className="tabular">{me.total}</span>
            <span className="text-sm font-medium text-ink-soft">pts</span>
          </p>
        </div>
      )}

      {scored.length === 0 ? (
        <EmptyState title="Ninguém pontuou ainda" icon={<Trophy className="size-6" />}>
          O primeiro check-in numa aula já coloca alguém no topo.
        </EmptyState>
      ) : (
        <>
          <ol aria-label="Top 3" className="mb-8 grid gap-3 sm:grid-cols-3">
            {top.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-(--radius-card) border border-line bg-white p-4"
              >
                <span className="tabular w-7 font-display text-lg font-bold text-ink-soft">
                  {r.position}º
                </span>
                <Avatar name={r.name} userId={r.id} photo={r.avatarKey} size="md" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/participantes/${r.id}`}
                    className="block truncate font-semibold hover:underline"
                  >
                    {r.name}
                  </Link>
                  <p className="tabular text-sm text-ink-soft">{r.total} pts</p>
                </div>
              </li>
            ))}
          </ol>

          <ol className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
            {ranking.map((row) => (
              <li
                key={row.id}
                className={cn(
                  "flex items-center gap-4 px-4 py-3",
                  row.id === user.id && "bg-violet/5",
                )}
              >
                <span className="tabular w-8 text-center font-semibold text-ink-soft">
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
                <span className="tabular font-semibold">
                  {row.total} <span className="text-xs font-normal text-ink-soft">pts</span>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
