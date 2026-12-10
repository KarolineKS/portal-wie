import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Gift,
  MapPin,
  Star,
  Trophy,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import mark from "../../../../public/brand/mark.png";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, SectionTitle, Stat } from "@/components/ui/layout";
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
import { requireUser } from "@/lib/dal";
import { formatDate, formatTime } from "@/lib/dates";

export const metadata: Metadata = { title: "Início" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [points, rank, history, upcoming, attended, recent, raffles] = await Promise.all([
    getUserPoints(user.id),
    getUserRank(user.id),
    getPointHistory(user.id, 5),
    listUpcomingEvents(5),
    listAttendedEventIds(user.id),
    listRecentEventMaterials(4),
    listRaffles(),
  ]);
  const now = new Date();
  const [next, ...later] = upcoming;
  const openRaffle = raffles.find((r) => !r.drawnAt);
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <header className="mb-8">
        <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-violet uppercase">
          {formatDate(now)}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Oi, {firstName}!
        </h1>
      </header>

      {next ? (
        <NextEventHero event={{ ...next, attended: attended.has(next.id) }} now={now} />
      ) : (
        <EmptyState
          title="Nenhum evento marcado por enquanto"
          icon={<CalendarDays className="size-6" />}
        >
          Assim que a organização publicar o próximo evento, ele aparece aqui.
        </EmptyState>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat
          label="Seus pontos"
          value={
            <span className="flex items-center gap-2">
              {points} <Star className="size-6 fill-gold text-gold" aria-hidden />
            </span>
          }
          hint={
            <Link href="/ranking" className="font-semibold text-violet hover:underline">
              Ver ranking
            </Link>
          }
        />
        <Stat
          label="Posição no ranking"
          icon={<Trophy className="size-5" />}
          value={rank ? `${rank.position}º` : "—"}
          hint={rank ? `de ${rank.of} participantes` : "Administradoras não entram no ranking"}
        />
        <Stat
          label="Eventos que você foi"
          icon={<CheckCircle2 className="size-5" />}
          value={attended.size}
          hint="Presenças confirmadas"
        />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          {later.length > 0 && (
            <section aria-labelledby="depois">
              <SectionTitle
                id="depois"
                action={
                  <Link
                    href="/eventos"
                    className="text-sm font-semibold text-violet hover:underline"
                  >
                    Agenda completa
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
                <Link
                  href="/materiais"
                  className="text-sm font-semibold text-violet hover:underline"
                >
                  Todas as aulas
                </Link>
              }
            >
              Materiais recentes
            </SectionTitle>
            {recent.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {recent.map((m) => (
                  <li key={m.id}>
                    <a
                      href={materialHref(m)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft hover:border-violet/40"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet/10 text-violet">
                        {m.kind === "recording" ? (
                          <Video className="size-5" />
                        ) : (
                          <ArrowRight className="size-5 -rotate-45" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{m.title}</span>
                        <span className="block truncate text-xs text-ink-soft">{m.eventTitle}</span>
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

        <aside className="space-y-6">
          {openRaffle && (
            <Link href="/sorteios" className="block">
              <div className="relative overflow-hidden rounded-2xl p-5 text-white brand-band">
                <Gift className="size-6 text-gold" aria-hidden />
                <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-white/80 uppercase">
                  Sorteio aberto
                </p>
                <p className="mt-1 font-display text-lg font-bold">{openRaffle.prize}</p>
                <p className="mt-1 text-sm text-white/85">
                  {openRaffle.minPoints > 0
                    ? points >= openRaffle.minPoints
                      ? "Você já está concorrendo."
                      : `Faltam ${openRaffle.minPoints - points} pontos para concorrer.`
                    : "Todas as participantes concorrem."}
                </p>
              </div>
            </Link>
          )}
          <section aria-labelledby="extrato">
            <h2 id="extrato" className="mb-3 text-sm font-semibold text-ink-soft">
              Últimos pontos
            </h2>
            {history.length ? (
              <ul className="divide-y divide-line rounded-2xl border border-line bg-white shadow-soft">
                {history.map((h) => (
                  <li
                    key={h.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{h.reason}</span>
                      <span className="text-xs text-ink-soft">{formatDate(h.createdAt)}</span>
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
              <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-ink-soft">
                Faça check-in no próximo evento com o código da aula para ganhar seus primeiros
                pontos.
              </p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}

function NextEventHero({
  event,
  now,
}: {
  event: {
    id: string;
    title: string;
    location: string | null;
    startsAt: Date;
    endsAt: Date;
    points: number;
    attended: boolean;
  };
  now: Date;
}) {
  const phase = eventPhase(event, now);
  const canCheckIn = isCheckinOpen(event, now) && !event.attended;
  return (
    <section
      aria-label="Próximo evento"
      className="relative overflow-hidden rounded-3xl bg-night p-6 text-white shadow-glow sm:p-8"
    >
      <div aria-hidden className="absolute inset-0 pixel-grid opacity-50" />
      <Image
        src={mark}
        alt=""
        width={260}
        height={260}
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-16 hidden size-64 -translate-y-1/2 rounded-full opacity-25 blur-[1px] lg:block"
      />
      <div
        aria-hidden
        className="absolute -top-24 -right-16 size-80 rounded-full bg-violet/40 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-28 left-1/3 size-72 rounded-full bg-orchid/25 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center lg:pr-40">
        <DateTile date={event.startsAt} tone="dark" className="w-20" />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
            {phase === "live" ? "● Acontecendo agora" : "Próximo evento"}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{event.title}</h2>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/75">
            <span>
              {formatTime(event.startsAt)}–{formatTime(event.endsAt)}
            </span>
            {event.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden /> {event.location}
              </span>
            )}
            {event.points > 0 && (
              <span className="inline-flex items-center gap-1 text-gold">
                <Star className="size-3.5 fill-current" aria-hidden /> {event.points} pts pela
                presença
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          {event.attended && (
            <Badge tone="success">
              <CheckCircle2 className="size-3" aria-hidden /> Presença confirmada
            </Badge>
          )}
          <Link
            href={`/eventos/${event.id}`}
            className={buttonClass(canCheckIn ? "brand" : "glass")}
          >
            {canCheckIn ? "Fazer check-in" : "Ver detalhes"}{" "}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
