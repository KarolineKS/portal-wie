import Link from "next/link";
import { Badge } from "@/components/ui/layout";
import { cn } from "@/components/ui/cn";
import { formatDateTime } from "@/lib/dates";
import type { RaffleWithWinners } from "../queries";

export function RaffleCriteria({ raffle }: { raffle: RaffleWithWinners }) {
  const parts = [];
  if (raffle.minPoints > 0) parts.push(`ter ${raffle.minPoints}+ pontos`);
  if (raffle.eventId && raffle.eventTitle) parts.push(`ter presença em "${raffle.eventTitle}"`);
  return (
    <p className="text-ink-soft text-sm">
      {parts.length
        ? `Para participar: ${parts.join(" e ")}.`
        : "Todas as participantes concorrem."}{" "}
      {raffle.winnersCount > 1 && `${raffle.winnersCount} ganhadoras.`}
    </p>
  );
}

export function RaffleCard({
  raffle,
  viewerId,
  footer,
}: {
  raffle: RaffleWithWinners;
  viewerId?: string;
  footer?: React.ReactNode;
}) {
  const drawn = !!raffle.drawnAt;
  return (
    <article
      className={cn("rounded-2xl border bg-white p-5", drawn ? "border-gold/40" : "border-line")}
    >
      <div className="flex flex-wrap items-center gap-2">
        {drawn ? <Badge tone="gold">★ Sorteado</Badge> : <Badge tone="iris">Em breve</Badge>}
        {drawn && (
          <span className="text-ink-soft font-mono text-xs">{formatDateTime(raffle.drawnAt!)}</span>
        )}
      </div>
      <h2 className="font-display mt-2 text-xl font-bold">{raffle.title}</h2>
      <p className="text-violet mt-1 font-medium">Prêmio: {raffle.prize}</p>
      {raffle.description && (
        <p className="mt-2 text-sm whitespace-pre-line">{raffle.description}</p>
      )}
      <div className="mt-2">
        <RaffleCriteria raffle={raffle} />
      </div>
      {raffle.eventId && raffle.eventTitle && (
        <Link
          href={`/eventos/${raffle.eventId}`}
          className="text-iris mt-1 inline-block text-xs hover:underline"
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
                w.userId === viewerId ? "bg-gold/25" : "bg-gold/10",
              )}
            >
              <span className="font-mono text-sm font-semibold text-[#8a6614]">{w.position}º</span>
              <span className="font-semibold">
                {w.name}
                {w.userId === viewerId && " — é você! 🎉"}
              </span>
              {w.course && <span className="text-ink-soft truncate text-xs">{w.course}</span>}
            </li>
          ))}
        </ol>
      )}
      {footer && <div className="border-line mt-4 border-t pt-4">{footer}</div>}
    </article>
  );
}
