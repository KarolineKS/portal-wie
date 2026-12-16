import "server-only";
import { and, eq, or } from "drizzle-orm";
import { users } from "@/db/schema";

/** A mesma composição de papéis de isParticipant, para consultas no banco. */
export const participantCondition = or(
  eq(users.role, "member"),
  and(eq(users.role, "admin"), eq(users.adminParticipant, true)),
);
