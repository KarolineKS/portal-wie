import { count, gte } from "drizzle-orm";
import {
  CalendarPlus,
  ClipboardList,
  Inbox,
  FolderUp,
  Gift,
  Star,
  Users,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader, SectionTitle, Stat } from "@/components/ui/layout";
import { getDb } from "@/db";
import { events, materials, users } from "@/db/schema";
import { DateTile } from "@/features/events/components/date-tile";
import { countPendingSubmissions } from "@/features/activities/queries";
import { listPastEvents } from "@/features/events/queries";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Administração" };

const ACTIONS = [
  {
    href: "/admin/eventos/novo",
    label: "Novo evento",
    text: "Aula, oficina ou encontro",
    Icon: CalendarPlus,
  },
  {
    href: "/admin/eventos",
    label: "Gravação e materiais",
    text: "Escolha a aula e anexe",
    Icon: Video,
  },
  {
    href: "/admin/atividades/nova",
    label: "Nova atividade",
    text: "Exercício com entrega",
    Icon: ClipboardList,
  },
  {
    href: "/admin/materiais",
    label: "Documento geral",
    text: "Regulamento, edital, guia",
    Icon: FolderUp,
  },
  { href: "/admin/sorteios", label: "Novo sorteio", text: "Prêmio e critérios", Icon: Gift },
  { href: "/admin/membros", label: "Lançar pontos", text: "Participação extra", Icon: Star },
];

export default async function AdminHomePage() {
  await requireAdmin();
  const db = getDb();
  const [[members], [upcoming], [files], past, toReview] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(events).where(gte(events.endsAt, new Date())),
    db.select({ n: count() }).from(materials),
    listPastEvents(30),
    countPendingSubmissions(),
  ]);
  const pending = past.filter((e) => e.materialCount === 0).slice(0, 5);

  return (
    <>
      <PageHeader eyebrow="Administração" title="Visão geral" />

      <section aria-labelledby="acoes" className="mb-10">
        <h2 id="acoes" className="sr-only">
          Ações rápidas
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ACTIONS.map(({ href, label, text, Icon }) => (
            <li key={href + label}>
              <Link
                href={href}
                className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-violet/40 hover:shadow-lift"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-linear-135 from-iris to-orchid text-white">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold group-hover:text-violet">{label}</span>
                  <span className="block text-xs text-ink-soft">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {toReview > 0 && (
        <Link
          href="/admin/atividades"
          className="mb-6 flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 font-semibold hover:bg-gold/15"
        >
          <Inbox className="size-5 text-[#8a6614]" aria-hidden />
          {toReview} {toReview === 1 ? "entrega esperando" : "entregas esperando"} correção
        </Link>
      )}

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <Stat label="Contas cadastradas" value={members.n} icon={<Users className="size-5" />} />
        <Stat
          label="Eventos por vir"
          value={upcoming.n}
          icon={<CalendarPlus className="size-5" />}
        />
        <Stat label="Materiais publicados" value={files.n} icon={<FolderUp className="size-5" />} />
      </div>

      <section aria-labelledby="pendentes">
        <SectionTitle id="pendentes">Aulas sem material</SectionTitle>
        {pending.length ? (
          <ul className="flex flex-col gap-3">
            {pending.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/admin/eventos/${e.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3 pr-4 shadow-soft hover:border-violet/40"
                >
                  <DateTile date={e.startsAt} />
                  <span className="min-w-0 flex-1 truncate font-semibold">{e.title}</span>
                  <Badge tone="orchid">
                    <Video className="size-3" aria-hidden /> Anexar gravação
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Tudo em dia" icon={<Video className="size-6" />}>
            Todas as aulas que já aconteceram têm material.
          </EmptyState>
        )}
      </section>
    </>
  );
}
