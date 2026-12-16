import { CalendarPlus, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { DateTile } from "@/features/events/components/date-tile";
import { listEventsForAdmin } from "@/features/events/queries";
import { eventPhase } from "@/features/events/rules";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Eventos · Admin" };

type AdminEvent = Awaited<ReturnType<typeof listEventsForAdmin>>[number];
type Df = Awaited<ReturnType<typeof getDateFormat>>;

/** O que ainda falta neste evento, na ordem em que a admin costuma resolver. */
function missingFor(e: AdminEvent, now: Date) {
  const phase = eventPhase(e, now);
  const items: string[] = [];
  if (e.status === "pending") items.push("esperando aprovação");
  if (!e.speakers.length) items.push("sem palestrante");
  if (phase !== "past" && !e.checkinCode && e.points > 0) items.push("sem código de check-in");
  if (phase === "past" && e.materialCount === 0) items.push("sem gravação");
  return items;
}

function EventRows({ items, now, df }: { items: AdminEvent[]; now: Date; df: Df }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
      {items.map((e) => {
        const phase = eventPhase(e, now);
        const missing = missingFor(e, now);
        return (
          <li key={e.id}>
            <Link
              href={`/admin/eventos/${e.id}`}
              className="group flex items-center gap-4 px-4 py-3 hover:bg-mist/60"
            >
              <DateTile date={e.startsAt} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-semibold">{e.title}</span>
                  {phase === "live" && <Badge tone="orchid">Acontecendo</Badge>}
                  {e.status === "pending" && <Badge tone="gold">Em análise</Badge>}
                </span>
                <span className="block truncate text-sm text-ink-soft">
                  {df.time(e.startsAt)}–{df.time(e.endsAt)}
                  {e.speakers.length > 0 && ` · ${e.speakers.join(", ")}`}
                </span>
              </span>
              <span className="hidden flex-col items-end gap-1 text-sm sm:flex">
                {missing.length ? (
                  <span className="text-[#8a6614]">{missing.join(" · ")}</span>
                ) : (
                  <span className="text-ink-faint">Tudo certo</span>
                )}
                <span className="tabular text-xs text-ink-soft">
                  {e.attendanceCount} {e.attendanceCount === 1 ? "presença" : "presenças"} ·{" "}
                  {e.materialCount} {e.materialCount === 1 ? "material" : "materiais"}
                </span>
              </span>
              <ChevronRight className="size-4 text-ink-faint group-hover:text-ink" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default async function AdminEventsPage() {
  await requireAdmin();
  const [events, df] = await Promise.all([listEventsForAdmin(), getDateFormat()]);
  const now = new Date();
  const upcoming = events.filter((e) => eventPhase(e, now) !== "past").reverse();
  const past = events.filter((e) => eventPhase(e, now) === "past");
  const add = (
    <Link href="/admin/eventos/novo" className={buttonClass("primary")}>
      <CalendarPlus className="size-4" aria-hidden /> Novo evento
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Eventos e aulas"
        description="Abra um evento para anexar a gravação, escolher palestrantes e acompanhar as presenças."
        actions={add}
      />
      {events.length === 0 ? (
        <EmptyState title="Nenhum evento cadastrado" action={add}>
          Crie o primeiro evento para ele aparecer na agenda das participantes.
        </EmptyState>
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="proximos">
            <SectionTitle id="proximos">Próximos</SectionTitle>
            {upcoming.length ? (
              <EventRows items={upcoming} now={now} df={df} />
            ) : (
              <p className="text-sm text-ink-soft">Nenhum evento marcado.</p>
            )}
          </section>
          {past.length > 0 && (
            <section aria-labelledby="passados">
              <SectionTitle id="passados">Já aconteceram</SectionTitle>
              <EventRows items={past} now={now} df={df} />
            </section>
          )}
        </div>
      )}
    </>
  );
}
