import { ChevronRight, MessageCircleQuestion, Mic, Plus } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { DateTile } from "@/features/events/components/date-tile";
import { eventPhase } from "@/features/events/rules";
import { countPendingByEvent } from "@/features/activities/queries";
import { listTalksForSpeaker } from "@/features/speakers/queries";
import { requireSpeaker } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Área da palestrante" };

export default async function SpeakerHomePage() {
  const df = await getDateFormat();
  const user = await requireSpeaker();
  const talks = await listTalksForSpeaker(user.id);
  const toReview = await countPendingByEvent(talks.map((t) => t.id));
  const now = new Date();
  const newTalk = (
    <Link href="/palestrante/nova" className={buttonClass("primary")}>
      <Plus className="size-4" aria-hidden /> Lançar palestra
    </Link>
  );
  const upcoming = talks.filter((t) => eventPhase(t, now) !== "past").reverse();
  const past = talks.filter((t) => eventPhase(t, now) === "past");

  const Row = ({ t }: { t: (typeof talks)[number] }) => (
    <li>
      <Link
        href={`/palestrante/${t.id}`}
        className="group flex items-center gap-4 rounded-(--radius-card) border border-line bg-white p-3 pr-4 hover:border-violet/40"
      >
        <DateTile date={t.startsAt} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-display text-lg font-bold group-hover:text-violet">
              {t.title}
            </span>
            {t.status === "pending" && <Badge tone="gold">Em análise</Badge>}
          </span>
          <span className="block text-sm text-ink-soft">
            {df.time(t.startsAt)}–{df.time(t.endsAt)}
            {t.location && ` · ${t.location}`}
          </span>
        </span>
        {t.pendingQuestions > 0 && (
          <Badge tone="orchid">
            <MessageCircleQuestion className="size-3" aria-hidden /> {t.pendingQuestions}{" "}
            {t.pendingQuestions === 1 ? "pergunta" : "perguntas"}
          </Badge>
        )}
        {(toReview.get(t.id) ?? 0) > 0 && (
          <Badge tone="iris">
            {toReview.get(t.id)} {toReview.get(t.id) === 1 ? "entrega" : "entregas"} para corrigir
          </Badge>
        )}
        <ChevronRight className="size-5 text-ink-soft/40 group-hover:text-violet" aria-hidden />
      </Link>
    </li>
  );

  return (
    <>
      <PageHeader
        title={`Olá, ${user.name.split(" ")[0]}!`}
        description="Aqui você lança suas palestras, publica slides e gravação, responde às perguntas e corrige as entregas."
        actions={newTalk}
      />
      {talks.length === 0 ? (
        <EmptyState
          title="Nenhuma palestra ainda"
          icon={<Mic className="size-6" />}
          action={newTalk}
        >
          Lance sua palestra com data e horário. A organização aprova e ela entra na agenda.
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {upcoming.length > 0 && (
            <section aria-labelledby="proximas">
              <SectionTitle id="proximas">Próximas palestras</SectionTitle>
              <ul className="flex flex-col gap-3">
                {upcoming.map((t) => (
                  <Row key={t.id} t={t} />
                ))}
              </ul>
            </section>
          )}
          {past.length > 0 && (
            <section aria-labelledby="anteriores">
              <SectionTitle id="anteriores">Já aconteceram</SectionTitle>
              <ul className="flex flex-col gap-3">
                {past.map((t) => (
                  <Row key={t.id} t={t} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
