import "server-only";
import { and, asc, eq, gte } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { listFeaturedSpeakers, speakersByEvent } from "@/features/speakers/queries";

/**
 * Dados do site público: só programação e palestrantes, nada das participantes.
 * Cacheado por alguns minutos para a página abrir instantânea.
 */
export async function getPublicSite() {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-site");

  const program = await getDb()
    .select({
      id: events.id,
      title: events.title,
      location: events.location,
      startsAt: events.startsAt,
      endsAt: events.endsAt,
    })
    .from(events)
    .where(and(eq(events.status, "published"), gte(events.endsAt, new Date())))
    .orderBy(asc(events.startsAt))
    .limit(8);
  const [byEvent, speakers] = await Promise.all([
    speakersByEvent(program.map((e) => e.id)),
    listFeaturedSpeakers(8),
  ]);
  return {
    program: program.map((e) => ({ ...e, speakers: byEvent.get(e.id) ?? [] })),
    speakers,
  };
}

export type PublicProgramItem = Awaited<ReturnType<typeof getPublicSite>>["program"][number];
