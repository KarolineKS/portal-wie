"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { comments, posts } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { type CurrentUser, requireUser } from "@/lib/dal";
import { commentSchema, postSchema } from "./schemas";

const canModerate = (user: CurrentUser, authorId: string) =>
  user.role === "admin" || user.id === authorId;

export async function createPost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values = formToObject(formData);
  const parsed = postSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb()
    .insert(posts)
    .values({ ...parsed.data, authorId: user.id });
  revalidatePath("/comunidade");
  return { success: "Publicado!" };
}

export async function deletePost(postId: string) {
  const user = await requireUser();
  const id = z.uuid().parse(postId);
  const db = getDb();
  const [post] = await db.select({ authorId: posts.authorId }).from(posts).where(eq(posts.id, id));
  if (!post || !canModerate(user, post.authorId)) return;
  await db.delete(posts).where(eq(posts.id, id));
  revalidatePath("/comunidade");
}

export async function addComment(
  postId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const id = z.uuid().parse(postId);
  const values = formToObject(formData);
  const parsed = commentSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb()
    .insert(comments)
    .values({ postId: id, authorId: user.id, content: parsed.data.content });
  revalidatePath("/comunidade");
  return { success: "ok" };
}

export async function deleteComment(commentId: string) {
  const user = await requireUser();
  const id = z.uuid().parse(commentId);
  const db = getDb();
  const [comment] = await db
    .select({ authorId: comments.authorId })
    .from(comments)
    .where(eq(comments.id, id));
  if (!comment || !canModerate(user, comment.authorId)) return;
  await db.delete(comments).where(eq(comments.id, id));
  revalidatePath("/comunidade");
}
