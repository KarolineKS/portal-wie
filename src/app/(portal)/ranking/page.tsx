import type { Metadata } from "next";
import { cn } from "@/components/ui/cn";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { getRanking } from "@/features/points/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Ranking" };

export default async function RankingPage() {
  const user = await requireUser();
  const ranking = await getRanking();

  return (
    <>
      <PageHeader
        eyebrow="Pontuação"
        title="Ranking"
        description="Pontos vêm da presença nos eventos e de atividades lançadas pela organização."
      />
      {ranking.length === 0 ? (
        <EmptyState title="Ninguém pontuou ainda" />
      ) : (
        <ol className="divide-line border-line divide-y overflow-hidden rounded-2xl border bg-white">
          {ranking.map((row, index) => (
            <li
              key={row.id}
              className={cn("flex items-center gap-4 px-4 py-3", row.id === user.id && "bg-iris/5")}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full font-mono text-sm font-semibold",
                  index < 3 ? "bg-gold/20 text-[#8a6614]" : "bg-mist text-ink-soft",
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {row.name}
                  {row.id === user.id && <span className="text-violet"> (você)</span>}
                </span>
                {row.course && (
                  <span className="text-ink-soft block truncate text-xs">{row.course}</span>
                )}
              </span>
              <span className="text-ink font-mono font-semibold">
                {row.total} <span className="text-ink-soft text-xs">pts</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
