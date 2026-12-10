import "server-only";
import { asc, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { getDb } from "@/db";
import { comments, posts, users, type PostKind } from "@/db/schema";

export async function listFeed({ kind, limit = 50 }: { kind?: PostKind | null; limit?: number }) {
  const db = getDb();
  const rows = await db
    .select({
      id: posts.id,
      kind: posts.kind,
      content: posts.content,
      linkUrl: posts.linkUrl,
      createdAt: posts.createdAt,
      authorId: users.id,
      authorName: users.name,
      authorCourse: users.course,
      authorLinkedin: users.linkedinUrl,
    })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.authorId))
    .where(kind ? eq(posts.kind, kind) : undefined)
    .orderBy(desc(posts.createdAt))
    .limit(limit);

  const postIds = rows.map((r) => r.id);
  const allComments = postIds.length
    ? await db
        .select({
          id: comments.id,
          postId: comments.postId,
          content: comments.content,
          createdAt: comments.createdAt,
          authorId: users.id,
          authorName: users.name,
        })
        .from(comments)
        .innerJoin(users, eq(users.id, comments.authorId))
        .where(inArray(comments.postId, postIds))
        .orderBy(asc(comments.createdAt))
    : [];

  return rows.map((post) => ({
    ...post,
    comments: allComments.filter((c) => c.postId === post.id),
  }));
}

export type FeedPost = Awaited<ReturnType<typeof listFeed>>[number];

/** Diretório para troca de LinkedIn: só quem preencheu o perfil. */
export async function listMemberDirectory() {
  return getDb()
    .select({
      id: users.id,
      name: users.name,
      course: users.course,
      bio: users.bio,
      linkedinUrl: users.linkedinUrl,
    })
    .from(users)
    .where(isNotNull(users.linkedinUrl))
    .orderBy(asc(users.name));
}
