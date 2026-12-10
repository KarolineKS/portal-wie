import { ChevronRight, MessageCircleQuestion, Mic } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { DateTile } from "@/features/events/components/date-tile";
import { eventPhase } from "@/features/events/rules";
import { listTalksForSpeaker } from "@/features/speakers/queries";
import { requireSpeaker } from "@/lib/dal";
import { formatTime } from "@/lib/dates";

export const metadata: Metadata = { title: "Área da palestrante" };

export default async function SpeakerHomePage() {
  const user = await requireSpeaker();
  const talks = await listTalksForSpeaker(user.id);
  const now = new Date();
  const upcoming = talks.filter((t) => eventPhase(t, now) !== "past").reverse();
  const past = talks.filter((t) => eventPhase(t, now) === "past");

  const Row = ({ t }: { t: (typeof talks)[number] }) => (
    <li>
      <Link
        href={`/palestrante/${t.id}`}
        className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-3 pr-4 hover:border-violet/40 hover:shadow-md hover:shadow-violet/5"
      >
        <DateTile date={t.startsAt} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-lg font-bold group-hover:text-violet">
            {t.title}
          </span>
          <span className="block text-sm text-ink-soft">
            {formatTime(t.startsAt)}–{formatTime(t.endsAt)}
            {t.location && ` · ${t.location}`}
          </span>
        </span>
        {t.pendingQuestions > 0 && (
          <Badge tone="orchid">
            <MessageCircleQuestion className="size-3" aria-hidden /> {t.pendingQuestions}{" "}
            {t.pendingQuestions === 1 ? "pergunta" : "perguntas"}
          </Badge>
        )}
        <ChevronRight className="size-5 text-ink-soft/40 group-hover:text-violet" aria-hidden />
      </Link>
    </li>
  );

  return (
    <>
      <PageHeader
        eyebrow="Área da palestrante"
        title={`Olá, ${user.name.split(" ")[0]}!`}
        description="Aqui você publica os slides e a gravação das suas palestras e responde às perguntas das participantes."
      />
      {talks.length === 0 ? (
        <EmptyState title="Nenhuma palestra ainda" icon={<Mic className="size-6" />}>
          Quando a organização te colocar como palestrante de um evento, ele aparece aqui.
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
