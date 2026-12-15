import { ArrowUpRight, Trash2 } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { SubmitButton } from "@/components/ui/submit-button";
import type { CurrentUser } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";
import { deleteComment, deletePost } from "../actions";
import { kindInfo } from "../kinds";
import type { FeedPost } from "../queries";
import { CommentForm } from "./comment-form";

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

async function Time({ date, now }: { date: Date; now: Date }) {
  const df = await getDateFormat();
  return (
    <time dateTime={date.toISOString()} title={df.dateTime(date)}>
      {df.relative(date, now)}
    </time>
  );
}

function DeleteButton({ action, confirm }: { action: () => Promise<void>; confirm: string }) {
  return (
    <form action={action}>
      <SubmitButton
        variant="ghost"
        pendingLabel="…"
        confirm={confirm}
        label="Apagar"
        className="size-7 p-0 text-ink-faint hover:text-danger"
      >
        <Trash2 className="size-3.5" aria-hidden />
      </SubmitButton>
    </form>
  );
}

/** Uma publicação do feed: autora, texto, link e a conversa embaixo. */
export function PostCard({
  post,
  viewer,
  now,
}: {
  post: FeedPost;
  viewer: CurrentUser;
  now: Date;
}) {
  const kind = kindInfo(post.kind);
  const canDelete = (authorId: string) => viewer.role === "admin" || viewer.id === authorId;
  const subtitle = post.authorHeadline ?? post.authorCourse;

  return (
    <article className="px-5 py-5">
      <header className="flex items-start gap-3">
        <Link href={`/participantes/${post.authorId}`} tabIndex={-1} aria-hidden>
          <Avatar name={post.authorName} userId={post.authorId} photo={post.authorAvatar} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <Link
              href={`/participantes/${post.authorId}`}
              className="font-semibold text-ink hover:underline"
            >
              {post.authorName}
            </Link>
            <span className="text-ink-faint">
              <Time date={post.createdAt} now={now} />
            </span>
          </p>
          <p className="truncate text-xs text-ink-soft">
            {kind.label}
            {subtitle && ` · ${subtitle}`}
          </p>
        </div>
        {canDelete(post.authorId) && (
          <DeleteButton action={deletePost.bind(null, post.id)} confirm="Apagar esta publicação?" />
        )}
      </header>

      <div className="mt-3 pl-[3.25rem]">
        <p className="leading-relaxed whitespace-pre-line text-ink">{post.content}</p>

        {post.linkUrl && (
          <a
            href={post.linkUrl}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className="group mt-3 flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-sm hover:border-line-strong"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">{hostname(post.linkUrl)}</span>
              <span className="block truncate text-xs text-ink-soft">{post.linkUrl}</span>
            </span>
            <ArrowUpRight
              className="size-4 shrink-0 text-ink-faint group-hover:text-ink"
              aria-hidden
            />
          </a>
        )}

        {post.authorLinkedin && post.kind === "linkedin" && post.authorId !== viewer.id && (
          <a
            href={post.authorLinkedin}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-violet hover:underline"
          >
            Conectar no LinkedIn <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        )}

        {post.comments.length > 0 && (
          <ul className="mt-4 space-y-3 border-l border-line pl-4">
            {post.comments.map((c) => (
              <li key={c.id} className="flex items-start gap-2.5">
                <Avatar name={c.authorName} userId={c.authorId} photo={c.authorAvatar} size="xs" />
                <div className="min-w-0 flex-1 text-sm">
                  <p>
                    <Link
                      href={`/participantes/${c.authorId}`}
                      className="font-semibold hover:underline"
                    >
                      {c.authorName}
                    </Link>{" "}
                    <span className="text-xs text-ink-faint">
                      <Time date={c.createdAt} now={now} />
                    </span>
                  </p>
                  <p className="mt-0.5 whitespace-pre-line text-ink">{c.content}</p>
                </div>
                {canDelete(c.authorId) && (
                  <DeleteButton
                    action={deleteComment.bind(null, c.id)}
                    confirm="Apagar comentário?"
                  />
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3">
          <CommentForm postId={post.id} />
        </div>
      </div>
    </article>
  );
}
