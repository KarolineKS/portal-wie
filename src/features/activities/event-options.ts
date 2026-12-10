import "server-only";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { events } from "@/db/schema";

export function listEventOptions() {
  return getDb()
    .select({ id: events.id, title: events.title })
    .from(events)
    .orderBy(desc(events.startsAt))
    .limit(100);
}
