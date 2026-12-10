import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, PageHeader } from "@/components/ui/layout";
import { EventTimeline } from "@/features/events/components/event-timeline";
import { listAttendedEventIds, listUpcomingEvents } from "@/features/events/queries";
import { getPointHistory, getUserPoints } from "@/features/points/queries";
import { requireUser } from "@/lib/dal";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [points, history, upcoming, attended] = await Promise.all([
    getUserPoints(user.id),
    getPointHistory(user.id, 6),
    listUpcomingEvents(4),
    listAttendedEventIds(user.id),
  ]);

  return (
    <>
      <PageHeader eyebrow="Painel" title={`Oi, ${user.name.split(" ")[0]}!`} />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="proximos">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 id="proximos" className="font-display text-xl font-bold">
              Próximos eventos
            </h2>
            <Link href="/eventos" className="text-sm font-semibold text-violet hover:underline">
              Agenda completa
            </Link>
          </div>
          {upcoming.length ? (
            <EventTimeline
              items={upcoming.map((e) => ({ ...e, attended: attended.has(e.id) }))}
              now={new Date()}
            />
          ) : (
            <EmptyState title="Nenhum evento marcado por enquanto" />
          )}
        </section>

        <aside aria-labelledby="pontos">
          <Card className="bg-ink text-white">
            <h2 id="pontos" className="font-mono text-xs tracking-widest text-gold uppercase">
              Seus pontos
            </h2>
            <p className="mt-2 font-display text-6xl font-extrabold">
              {points}
              <span className="ml-1 text-2xl text-gold">★</span>
            </p>
            <Link
              href="/ranking"
              className="mt-2 inline-block text-sm text-white/80 hover:text-white"
            >
              Ver ranking →
            </Link>
          </Card>
          <h3 className="mt-6 mb-2 text-sm font-semibold text-ink-soft">Últimos lançamentos</h3>
          {history.length ? (
            <ul className="space-y-2 text-sm">
              {history.map((h) => (
                <li key={h.id} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate">{h.reason}</span>
                    <span className="font-mono text-xs text-ink-soft">
                      {formatDate(h.createdAt)}
                    </span>
                  </span>
                  <span
                    className={`font-mono font-semibold ${h.amount > 0 ? "text-success" : "text-danger"}`}
                  >
                    {h.amount > 0 ? `+${h.amount}` : h.amount}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">
              Faça check-in no próximo evento com o código da aula para ganhar seus primeiros
              pontos.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
