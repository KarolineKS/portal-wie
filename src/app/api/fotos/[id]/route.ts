import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { idSchema } from "@/features/events/schemas";
import { getCurrentUser } from "@/lib/dal";
import { openUpload } from "@/lib/storage";
import { fileExtension } from "@/lib/uploads";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

/**
 * Foto de perfil. A das palestrantes é pública (aparece no site do evento);
 * a das participantes só abre para quem está logada.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/fotos/[id]">) {
  const id = idSchema.safeParse((await ctx.params).id);
  if (!id.success) return new Response(null, { status: 404 });

  const [user] = await getDb()
    .select({ key: users.avatarKey, role: users.role })
    .from(users)
    .where(eq(users.id, id.data))
    .limit(1);
  if (!user?.key) return new Response(null, { status: 404 });
  const isPublic = user.role !== "member";
  if (!isPublic && !(await getCurrentUser())) return new Response(null, { status: 404 });

  const mime = MIME[fileExtension(user.key)];
  if (!mime) return new Response(null, { status: 404 });
  try {
    const { stream, size } = await openUpload(user.key);
    return new Response(stream, {
      headers: {
        "Content-Type": mime,
        "Content-Length": String(size),
        "Cache-Control": isPublic ? "public, max-age=300" : "private, max-age=300",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
