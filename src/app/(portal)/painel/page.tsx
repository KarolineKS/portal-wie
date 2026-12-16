import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  PlayCircle,
  FileText,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { DateTile } from "@/features/events/components/date-tile";
import { EventList } from "@/features/events/components/event-card";
import {
  listAttendedEventIds,
  listRecentEventMaterials,
  listUpcomingEvents,
} from "@/features/events/queries";
import { eventPhase, isCheckinOpen } from "@/features/events/rules";
import { materialHref } from "@/features/materials/components/material-list";
import { getPointHistory, getUserPoints, getUserRank } from "@/features/points/queries";
import { listRaffles } from "@/features/raffles/queries";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Início" };

export default async function DashboardPage() {
  const df = await getDateFormat();
  const user = await requireUser();
  const [points, rank, history, upcoming, attended, recent, raffles] = await Promise.all([
    getUserPoints(user.id),
    getUserRank(user.id),
    getPointHistory(user.id, 5),
    listUpcomingEvents(5),
    listAttendedEventIds(user.id),
    listRecentEventMaterials(5),
    listRaffles(),
  ]);
  const now = new Date();
  const [next, ...later] = upcoming;
  const openRaffle = raffles.find((r) => !r.drawnAt);
  const competes = isParticipant(user);

  return (
    <>
      <PageHeader
        title={`Olá, ${user.name.split(" ")[0]}`}
        description={
          competes && rank ? (
            <>
              <span className="tabular font-medium text-ink">{points} pontos</span> ·{" "}
              {rank.position}º de {rank.of} no{" "}
              <Link
                href="/ranking"
                className="underline decoration-line-strong underline-offset-4 hover:decoration-ink"
              >
                ranking
              </Link>{" "}
              · {attended.size} {attended.size === 1 ? "presença" : "presenças"}
            </>
          ) : (
            df.date(now)
          )
        }
      />

      {next ? (
        <NextEvent
          event={{ ...next, attended: attended.has(next.id) }}
          participates={competes}
          now={now}
        />
      ) : (
        <EmptyState title="Nenhum evento marcado por enquanto" icon={<CalendarDays />}>
          Assim que a organização publicar o próximo evento, ele aparece aqui.
        </EmptyState>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-10">
          {later.length > 0 && (
            <section aria-labelledby="depois">
              <SectionTitle
                id="depois"
                action={
                  <Link href="/eventos" className="text-sm text-ink-soft hover:text-ink">
                    Ver agenda
                  </Link>
                }
              >
                Depois disso
              </SectionTitle>
              <EventList
                items={later.map((e) => ({ ...e, attended: attended.has(e.id) }))}
                now={now}
              />
            </section>
          )}

          <section aria-labelledby="novidades">
            <SectionTitle
              id="novidades"
              action={
                <Link href="/materiais" className="text-sm text-ink-soft hover:text-ink">
                  Ver todos
                </Link>
              }
            >
              Materiais recentes
            </SectionTitle>
            {recent.length ? (
              <ul className="divide-y divide-line rounded-(--radius-card) border border-line bg-white">
                {recent.map((m) => (
                  <li key={m.id}>
                    <a
                      href={materialHref(m)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-mist/60"
                    >
                      {m.kind === "recording" ? (
                        <PlayCircle className="size-4 shrink-0 text-ink-faint" aria-hidden />
                      ) : (
                        <FileText className="size-4 shrink-0 text-ink-faint" aria-hidden />
                      )}
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{m.title}</span>
                      <span className="hidden truncate text-sm text-ink-soft sm:block">
                        {m.eventTitle}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-soft">
                Depois de cada aula, slides e gravações aparecem aqui.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-8">
          {competes && openRaffle && (
            <section aria-labelledby="sorteio">
              <SectionTitle id="sorteio">Sorteio aberto</SectionTitle>
              <Link
                href="/sorteios"
                className="block rounded-(--radius-card) border border-line bg-white p-4 hover:border-line-strong"
              >
                <p className="font-medium">{openRaffle.prize}</p>
                <p className="mt-1 text-sm text-ink-soft">
                  {openRaffle.minPoints > 0
                    ? points >= openRaffle.minPoints
                      ? "Você já está concorrendo."
                      : `Faltam ${openRaffle.minPoints - points} pontos para concorrer.`
                    : "Todas as participantes concorrem."}
                </p>
              </Link>
            </section>
          )}
          {competes && (
            <section aria-labelledby="extrato">
              <SectionTitle id="extrato">Últimos pontos</SectionTitle>
              {history.length ? (
                <ul className="space-y-3">
                  {history.map((h) => (
                    <li key={h.id} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0">
                        <span className="block truncate">{h.reason}</span>
                        <span className="text-xs text-ink-faint">{df.date(h.createdAt)}</span>
                      </span>
                      <span
                        className={`tabular font-medium ${h.amount > 0 ? "text-success" : "text-danger"}`}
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
            </section>
          )}
        </aside>
      </div>
    </>
  );
}

/** Próximo evento: a única peça em destaque do painel, sem efeitos, com a ação principal. */
async function NextEvent({
  event,
  participates,
  now,
}: {
  participates: boolean;
  event: {
    id: string;
    title: string;
    location: string | null;
    startsAt: Date;
    endsAt: Date;
    points: number;
    meetingUrl: string | null;
    attended: boolean;
  };
  now: Date;
}) {
  const df = await getDateFormat();
  const live = eventPhase(event, now) === "live";
  const canCheckIn = participates && isCheckinOpen(event, now) && !event.attended;
  return (
    <section
      aria-label="Próximo evento"
      className="flex flex-col gap-5 rounded-(--radius-card) border border-line bg-white p-5 lg:flex-row lg:flex-wrap lg:items-center"
    >
      <DateTile date={event.startsAt} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-ink-soft">
          {live ? (
            <span className="font-medium text-orchid">Acontecendo agora</span>
          ) : (
            "Próximo evento"
          )}
        </p>
        <h2 className="mt-0.5 font-display text-xl font-bold tracking-[-0.01em]">{event.title}</h2>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span className="tabular inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden />
            {df.time(event.startsAt)}–{df.time(event.endsAt)}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden /> {event.location}
            </span>
          )}
          {event.points > 0 && <span>{event.points} pontos pela presença</span>}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {event.attended && (
          <Badge tone="success">
            <CheckCircle2 className="size-3" aria-hidden /> Presença confirmada
          </Badge>
        )}
        {event.meetingUrl && (live || canCheckIn) && (
          <a
            href={event.meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass(canCheckIn ? "secondary" : "primary")}
          >
            <Video aria-hidden /> Entrar na sala
          </a>
        )}
        <Link
          href={`/eventos/${event.id}`}
          className={buttonClass(canCheckIn ? "primary" : "secondary")}
        >
          {canCheckIn ? "Fazer check-in" : "Ver aula"} <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  );
}
