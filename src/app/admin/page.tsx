import { CalendarPlus, ChevronRight, ClipboardList, Gift, Plus, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { PageHeader, SectionTitle, Stat } from "@/components/ui/layout";
import { listActivitiesForAdmin, countMembers } from "@/features/activities/queries";
import { DateTile } from "@/features/events/components/date-tile";
import { listEventsForAdmin } from "@/features/events/queries";
import { eventPhase } from "@/features/events/rules";
import { listRaffles } from "@/features/raffles/queries";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Administração" };

type Task = { href: string; title: string; detail: string; action: string; Icon: typeof Video };

export default async function AdminHomePage() {
  const admin = await requireAdmin();
  const [events, activities, members, raffles, df] = await Promise.all([
    listEventsForAdmin(),
    listActivitiesForAdmin(),
    countMembers(),
    listRaffles(),
    getDateFormat(),
  ]);
  const now = new Date();
  const upcoming = events
    .filter((e) => e.status === "published" && eventPhase(e, now) !== "past")
    .reverse();
  const past = events.filter((e) => e.status === "published" && eventPhase(e, now) === "past");
  const next = upcoming[0];

  // Pendências: o que a organização precisa resolver, mais urgente primeiro.
  const tasks: Task[] = [
    ...events
      .filter((e) => e.status === "pending")
      .map((e) => ({
        href: `/admin/eventos/${e.id}`,
        title: e.title,
        detail: `Palestra lançada por ${e.speakers.join(", ") || "palestrante"} · ${df.dateTime(e.startsAt)}`,
        action: "Revisar",
        Icon: CalendarPlus,
      })),
    ...activities
      .filter((a) => a.pending > 0)
      .map((a) => ({
        href: `/admin/atividades/${a.id}`,
        title: a.title,
        detail: `${a.pending} ${a.pending === 1 ? "entrega" : "entregas"} esperando correção`,
        action: "Corrigir",
        Icon: ClipboardList,
      })),
    ...past
      .filter((e) => e.materialCount === 0)
      .slice(0, 5)
      .map((e) => ({
        href: `/admin/eventos/${e.id}`,
        title: e.title,
        detail: `Aconteceu em ${df.date(e.startsAt)} e ainda não tem gravação`,
        action: "Anexar gravação",
        Icon: Video,
      })),
    ...upcoming
      .filter((e) => !e.speakers.length)
      .map((e) => ({
        href: `/admin/eventos/${e.id}`,
        title: e.title,
        detail: `${df.dateTime(e.startsAt)} · sem palestrante definida`,
        action: "Definir",
        Icon: CalendarPlus,
      })),
  ];
  const openRaffles = raffles.filter((r) => !r.drawnAt).length;
  const attendances = past.reduce((sum, e) => sum + e.attendanceCount, 0);

  return (
    <>
      <PageHeader
        title={`Olá, ${admin.name.split(" ")[0]}`}
        description={df.date(now)}
        actions={
          <>
            <Link href="/admin/atividades/nova" className={buttonClass("secondary")}>
              <Plus className="size-4" aria-hidden /> Atividade
            </Link>
            <Link href="/admin/eventos/novo" className={buttonClass("primary")}>
              <Plus className="size-4" aria-hidden /> Evento
            </Link>
          </>
        }
      />

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Participantes"
          value={members}
          hint={
            <Link href="/admin/membros" className="hover:text-ink">
              Ver lista
            </Link>
          }
        />
        <Stat label="Eventos por vir" value={upcoming.length} />
        <Stat
          label="Presenças até agora"
          value={attendances}
          hint={
            past.length
              ? `em ${past.length} ${past.length === 1 ? "evento" : "eventos"}`
              : undefined
          }
        />
        <Stat
          label="Sorteios abertos"
          value={openRaffles}
          hint={
            <Link href="/admin/sorteios" className="hover:text-ink">
              Ver sorteios
            </Link>
          }
        />
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="pendencias">
          <SectionTitle id="pendencias">
            Para resolver{" "}
            {tasks.length > 0 && (
              <span className="tabular font-normal text-ink-soft">{tasks.length}</span>
            )}
          </SectionTitle>
          {tasks.length ? (
            <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
              {tasks.map((t) => (
                <li key={t.href + t.action}>
                  <Link
                    href={t.href}
                    className="group flex items-center gap-3 px-4 py-3 hover:bg-mist/60"
                  >
                    <t.Icon className="size-4 shrink-0 text-ink-faint" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{t.title}</span>
                      <span className="block text-sm text-ink-soft">{t.detail}</span>
                    </span>
                    <span className="max-w-28 shrink-0 text-right text-sm font-medium text-violet group-hover:underline">
                      {t.action}
                    </span>
                    <ChevronRight className="size-4 text-ink-faint" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-(--radius-card) border border-line bg-white px-4 py-6 text-sm text-ink-soft">
              Nada pendente. Entregas corrigidas, aulas com gravação e palestrantes definidas.
            </p>
          )}
        </section>

        <aside className="space-y-8">
          <section aria-labelledby="proximo">
            <SectionTitle
              id="proximo"
              action={
                <Link href="/admin/eventos" className="text-sm text-ink-soft hover:text-ink">
                  Todos
                </Link>
              }
            >
              Próximo evento
            </SectionTitle>
            {next ? (
              <Link
                href={`/admin/eventos/${next.id}`}
                className="block rounded-(--radius-card) border border-line bg-white p-4 hover:border-line-strong"
              >
                <div className="flex gap-3">
                  <DateTile date={next.startsAt} />
                  <div className="min-w-0">
                    <p className="font-semibold">{next.title}</p>
                    <p className="text-sm text-ink-soft">
                      {df.time(next.startsAt)}–{df.time(next.endsAt)}
                    </p>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                  <dt className="text-ink-soft">Palestrante</dt>
                  <dd className="truncate">{next.speakers.join(", ") || "—"}</dd>
                  <dt className="text-ink-soft">Check-in</dt>
                  <dd className="font-mono">{next.checkinCode ?? "—"}</dd>
                  <dt className="text-ink-soft">Local</dt>
                  <dd className="truncate">{next.location ?? "—"}</dd>
                </dl>
              </Link>
            ) : (
              <p className="text-sm text-ink-soft">
                Nenhum evento marcado.{" "}
                <Link
                  href="/admin/eventos/novo"
                  className="font-medium text-violet hover:underline"
                >
                  Criar evento
                </Link>
              </p>
            )}
          </section>

          <section aria-labelledby="atalhos">
            <SectionTitle id="atalhos">Atalhos</SectionTitle>
            <ul className="space-y-1 text-sm">
              {[
                { href: "/admin/materiais", label: "Publicar documento geral", Icon: Video },
                { href: "/admin/sorteios", label: "Criar sorteio", Icon: Gift },
                { href: "/admin/membros", label: "Lançar pontos extras", Icon: Plus },
                {
                  href: "/admin/membros?aba=equipe",
                  label: "Adicionar alguém à equipe",
                  Icon: Plus,
                },
              ].map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
                  >
                    <Icon className="size-4 text-ink-faint" aria-hidden /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
