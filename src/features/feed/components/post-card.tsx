import { Badge } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import type { CurrentUser } from "@/lib/dal";
import { formatDateTime } from "@/lib/dates";
import { deleteComment, deletePost } from "../actions";
import { kindInfo } from "../kinds";
import type { FeedPost } from "../queries";
import { CommentForm } from "./comment-form";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function PostCard({ post, viewer }: { post: FeedPost; viewer: CurrentUser }) {
  const kind = kindInfo(post.kind);
  const canDelete = (authorId: string) => viewer.role === "admin" || viewer.id === authorId;

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <header className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-iris to-orchid font-display text-sm font-bold text-white"
        >
          {initials(post.authorName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {post.authorName}
            {post.authorLinkedin && (
              <a
                href={post.authorLinkedin}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="ml-2 text-xs font-semibold text-iris hover:underline"
              >
                LinkedIn
              </a>
            )}
          </p>
          <p className="text-xs text-ink-soft">
            {post.authorCourse && `${post.authorCourse} · `}
            {formatDateTime(post.createdAt)}
          </p>
        </div>
        <Badge tone={kind.tone}>{kind.label}</Badge>
      </header>

      <p className="mt-4 leading-relaxed whitespace-pre-line">{post.content}</p>
      {post.linkUrl && (
        <a
          href={post.linkUrl}
          target="_blank"
          rel="noopener noreferrer nofollow ugc"
          className="mt-3 block truncate rounded-xl border border-line bg-mist px-3 py-2 text-sm text-iris hover:border-iris"
        >
          {post.linkUrl}
        </a>
      )}

      <footer className="mt-4 border-t border-line pt-4">
        {post.comments.length > 0 && (
          <ul className="mb-3 space-y-2">
            {post.comments.map((c) => (
              <li key={c.id} className="group flex items-start gap-2 text-sm">
                <p className="min-w-0 flex-1 rounded-xl bg-mist px-3 py-2">
                  <span className="font-semibold">{c.authorName}</span>{" "}
                  <span className="whitespace-pre-line">{c.content}</span>
                </p>
                {canDelete(c.authorId) && (
                  <form action={deleteComment.bind(null, c.id)}>
                    <SubmitButton
                      variant="ghost"
                      pendingLabel="…"
                      confirm="Apagar comentário?"
                      className="px-2 text-xs"
                    >
                      Apagar
                    </SubmitButton>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <CommentForm postId={post.id} />
          </div>
          {canDelete(post.authorId) && (
            <form action={deletePost.bind(null, post.id)}>
              <SubmitButton
                variant="ghost"
                pendingLabel="…"
                confirm="Apagar esta publicação?"
                className="text-danger"
              >
                Apagar
              </SubmitButton>
            </form>
          )}
        </div>
      </footer>
    </article>
  );
}
