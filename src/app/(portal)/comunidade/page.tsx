import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Card, EmptyState, PageHeader } from "@/components/ui/layout";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { PostCard } from "@/features/feed/components/post-card";
import { PostComposer } from "@/features/feed/components/post-composer";
import { POST_KINDS, parseKind } from "@/features/feed/kinds";
import { listFeed } from "@/features/feed/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Comunidade" };

export default async function CommunityPage({ searchParams }: PageProps<"/comunidade">) {
  const user = await requireUser();
  const kind = parseKind((await searchParams).tipo);
  const [feed, [me]] = await Promise.all([
    listFeed({ kind }),
    getDb().select({ linkedinUrl: users.linkedinUrl }).from(users).where(eq(users.id, user.id)),
  ]);

  const filters = [{ value: null, label: "Tudo" }, ...POST_KINDS];

  return (
    <>
      <PageHeader
        eyebrow="Comunidade"
        title="Feed"
        description="Insights das aulas, vagas, eventos de fora e troca de LinkedIn entre as participantes."
        actions={
          <Link href="/comunidade/membros" className={buttonClass("secondary")}>
            Quem está aqui
          </Link>
        }
      />
      <div className="mx-auto max-w-2xl">
        <Card className="mb-6">
          <PostComposer hasLinkedin={!!me?.linkedinUrl} />
        </Card>
        <nav aria-label="Filtrar publicações" className="mb-4 flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <Link
              key={f.label}
              href={f.value ? `/comunidade?tipo=${f.value}` : "/comunidade"}
              aria-current={kind === f.value ? "page" : undefined}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium",
                kind === f.value ? "bg-ink text-white" : "text-ink-soft hover:bg-white",
              )}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        {feed.length === 0 ? (
          <EmptyState title="Nada por aqui ainda">Que tal fazer a primeira publicação?</EmptyState>
        ) : (
          <div className="space-y-4">
            {feed.map((post) => (
              <PostCard key={post.id} post={post} viewer={user} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
