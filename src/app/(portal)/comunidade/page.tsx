import { eq } from "drizzle-orm";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { CommunityHeader } from "@/features/feed/components/community-tabs";
import { PostCard } from "@/features/feed/components/post-card";
import { PostComposer } from "@/features/feed/components/post-composer";
import { POST_KINDS, parseKind } from "@/features/feed/kinds";
import { listFeed } from "@/features/feed/queries";
import { listDirectory } from "@/features/profile/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Comunidade" };

export default async function CommunityPage({ searchParams }: PageProps<"/comunidade">) {
  const user = await requireUser();
  const kind = parseKind((await searchParams).tipo);
  const [feed, [me], directory] = await Promise.all([
    listFeed({ kind }),
    getDb()
      .select({ linkedinUrl: users.linkedinUrl, avatarKey: users.avatarKey })
      .from(users)
      .where(eq(users.id, user.id)),
    listDirectory(),
  ]);
  const now = new Date();
  const people = directory.filter((m) => m.id !== user.id && m.linkedinUrl).slice(0, 6);
  const filters = [{ value: null, label: "Tudo" }, ...POST_KINDS];

  return (
    <>
      <CommunityHeader
        current="feed"
        description="Insights das aulas, vagas, eventos e troca de LinkedIn entre as participantes."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,42rem)_17rem] lg:justify-between">
        <div>
          <div className="overflow-hidden rounded-(--radius-card) border border-line bg-white">
            <PostComposer
              hasLinkedin={!!me?.linkedinUrl}
              avatar={<Avatar name={user.name} userId={user.id} photo={me?.avatarKey} />}
            />

            <nav
              aria-label="Filtrar publicações"
              className="flex gap-1 overflow-x-auto border-y border-line bg-canvas px-4 py-2"
            >
              {filters.map((f) => (
                <Link
                  key={f.label}
                  href={f.value ? `/comunidade?tipo=${f.value}` : "/comunidade"}
                  aria-current={kind === f.value ? "page" : undefined}
                  className={cn(
                    "shrink-0 rounded-md px-2.5 py-1 text-sm",
                    kind === f.value
                      ? "bg-white font-medium text-ink ring-1 ring-line"
                      : "text-ink-soft hover:text-ink",
                  )}
                >
                  {f.label}
                </Link>
              ))}
            </nav>

            {feed.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-ink-soft">
                {kind
                  ? "Nenhuma publicação deste tipo ainda."
                  : "Nenhuma publicação ainda. Escreva a primeira aí em cima."}
              </p>
            ) : (
              <div className="divide-y divide-line">
                {feed.map((post) => (
                  <PostCard key={post.id} post={post} viewer={user} now={now} />
                ))}
              </div>
            )}
          </div>
        </div>

        <aside aria-labelledby="conectar" className="lg:sticky lg:top-8 lg:self-start">
          <h2 id="conectar" className="text-sm font-semibold">
            Para conectar
          </h2>
          {people.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">
              Ninguém colocou o LinkedIn no perfil ainda.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {people.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <Avatar name={m.name} userId={m.id} photo={m.avatarKey} size="sm" />
                  <Link href={`/participantes/${m.id}`} className="min-w-0 flex-1 hover:underline">
                    <span className="block truncate text-sm font-medium">{m.name}</span>
                    <span className="block truncate text-xs text-ink-soft">
                      {m.headline ?? m.course ?? "Participante"}
                    </span>
                  </Link>
                  <a
                    href={m.linkedinUrl!}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    aria-label={`LinkedIn de ${m.name}`}
                    title="LinkedIn"
                    className="grid size-7 place-items-center rounded-md text-ink-faint hover:bg-mist hover:text-ink"
                  >
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/comunidade/membros"
            className="mt-4 inline-block text-sm font-medium text-violet hover:underline"
          >
            Ver todas as participantes
          </Link>
        </aside>
      </div>
    </>
  );
}
