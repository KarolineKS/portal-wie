import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { activities, submissions } from "@/db/schema";
import { idSchema } from "@/features/events/schemas";
import { canReviewActivity } from "@/features/speakers/access";
import { getCurrentUser } from "@/lib/dal";
import { openUpload } from "@/lib/storage";
import { contentDisposition, isInlineMime } from "@/lib/uploads";

/** Arquivo de uma entrega: abrem a autora, as administradoras e a palestrante da aula. */
export async function GET(_request: Request, ctx: RouteContext<"/api/entregas/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Não autorizado", { status: 401 });

  const id = idSchema.safeParse((await ctx.params).id);
  if (!id.success) return new Response("Não encontrado", { status: 404 });

  const [row] = await getDb()
    .select({ sub: submissions, eventId: activities.eventId })
    .from(submissions)
    .innerJoin(activities, eq(activities.id, submissions.activityId))
    .where(eq(submissions.id, id.data))
    .limit(1);
  const sub = row?.sub;
  const allowed = !!row && (row.sub.userId === user.id || (await canReviewActivity(user, row)));
  // 404 também para quem não pode ver, para não revelar que a entrega existe.
  if (!sub || !sub.fileKey || !allowed) {
    return new Response("Não encontrado", { status: 404 });
  }

  try {
    const { stream, size } = await openUpload(sub.fileKey);
    const inline = isInlineMime(sub.mimeType);
    return new Response(stream, {
      headers: {
        "Content-Type": inline ? sub.mimeType! : "application/octet-stream",
        "Content-Length": String(size),
        "Content-Disposition": contentDisposition(
          inline ? "inline" : "attachment",
          sub.fileName ?? "entrega",
        ),
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Arquivo indisponível", { status: 404 });
  }
}
