import Link from "next/link";
import { Badge } from "@/components/ui/layout";
import { cn } from "@/components/ui/cn";
import { getDateFormat } from "@/lib/timezone";
import type { RaffleWithWinners } from "../queries";

export function RaffleCriteria({ raffle }: { raffle: RaffleWithWinners }) {
  const parts = [];
  if (raffle.minPoints > 0) parts.push(`ter ${raffle.minPoints}+ pontos`);
  if (raffle.eventId && raffle.eventTitle) parts.push(`ter presença em "${raffle.eventTitle}"`);
  return (
    <p className="text-sm text-ink-soft">
      {parts.length
        ? `Para participar: ${parts.join(" e ")}.`
        : "Todas as participantes concorrem."}{" "}
      {raffle.winnersCount > 1 && `${raffle.winnersCount} ganhadoras.`}
    </p>
  );
}

export async function RaffleCard({
  raffle,
  viewerId,
  footer,
}: {
  raffle: RaffleWithWinners;
  viewerId?: string;
  footer?: React.ReactNode;
}) {
  const df = await getDateFormat();
  const drawn = !!raffle.drawnAt;
  return (
    <article className={cn("rounded-(--radius-card) border border-line bg-white p-5")}>
      <div className="flex flex-wrap items-center gap-2">
        {drawn ? <Badge tone="gold">Sorteado</Badge> : <Badge tone="iris">Em breve</Badge>}
        {drawn && (
          <span className="tabular text-xs text-ink-soft">{df.dateTime(raffle.drawnAt!)}</span>
        )}
      </div>
      <h2 className="mt-2 font-display text-xl font-bold">{raffle.title}</h2>
      <p className="mt-1 font-medium">Prêmio: {raffle.prize}</p>
      {raffle.description && (
        <p className="mt-2 text-sm whitespace-pre-line">{raffle.description}</p>
      )}
      <div className="mt-2">
        <RaffleCriteria raffle={raffle} />
      </div>
      {raffle.eventId && raffle.eventTitle && (
        <Link
          href={`/eventos/${raffle.eventId}`}
          className="mt-1 inline-block text-xs text-iris hover:underline"
        >
          Ver evento
        </Link>
      )}
      {drawn && (
        <ol className="mt-4 space-y-2">
          {raffle.winners.map((w) => (
            <li
              key={w.userId}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2",
                w.userId === viewerId ? "bg-gold/15" : "bg-mist",
              )}
            >
              <span className="tabular text-sm font-semibold text-ink-soft">{w.position}º</span>
              <span className="font-semibold">
                {w.name}
                {w.userId === viewerId && " (você)"}
              </span>
              {w.course && <span className="truncate text-xs text-ink-soft">{w.course}</span>}
            </li>
          ))}
        </ol>
      )}
      {footer && <div className="mt-4 border-t border-line pt-4">{footer}</div>}
    </article>
  );
}
