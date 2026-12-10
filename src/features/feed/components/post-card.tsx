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
    <article className="border-line rounded-2xl border bg-white p-5">
      <header className="flex items-start gap-3">
        <span
          aria-hidden
          className="from-iris to-orchid font-display grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br text-sm font-bold text-white"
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
                className="text-iris ml-2 text-xs font-semibold hover:underline"
              >
                LinkedIn
              </a>
            )}
          </p>
          <p className="text-ink-soft text-xs">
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
          className="border-line bg-mist text-iris hover:border-iris mt-3 block truncate rounded-xl border px-3 py-2 text-sm"
        >
          {post.linkUrl}
        </a>
      )}

      <footer className="border-line mt-4 border-t pt-4">
        {post.comments.length > 0 && (
          <ul className="mb-3 space-y-2">
            {post.comments.map((c) => (
              <li key={c.id} className="group flex items-start gap-2 text-sm">
                <p className="bg-mist min-w-0 flex-1 rounded-xl px-3 py-2">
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
