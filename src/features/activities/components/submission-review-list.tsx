import { FileText, Inbox, Link2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card, EmptyState } from "@/components/ui/layout";
import { getDateFormat } from "@/lib/timezone";
import { formatBytes } from "@/lib/uploads";
import type { AdminSubmission } from "../queries";
import { ReviewForm } from "./review-form";
import { StatusBadge } from "./status-badge";

/** Entregas de uma atividade com o formulário de correção. Usado pela admin e pela palestrante. */
export async function SubmissionReviewList({
  submissions: subs,
}: {
  submissions: AdminSubmission[];
}) {
  const df = await getDateFormat();
  return (
    <>
      {subs.length === 0 ? (
        <EmptyState title="Nenhuma entrega ainda" icon={<Inbox className="size-6" />}>
          As entregas aparecem aqui assim que as participantes enviarem.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-4">
          {subs.map((s) => (
            <li key={s.id}>
              <Card className="grid gap-5 lg:grid-cols-[1fr_22rem]">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.userName} userId={s.userId} photo={s.userAvatar} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{s.userName}</p>
                      <p className="truncate text-xs text-ink-soft">
                        {s.userEmail} · enviada em {df.dateTime(s.submittedAt)}
                      </p>
                    </div>
                    <StatusBadge
                      view={s.status}
                      label={s.status === "submitted" ? "Para corrigir" : undefined}
                    />
                  </div>
                  <div className="mt-4 space-y-2 text-sm">
                    {s.fileName && (
                      <a
                        href={`/api/entregas/${s.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 font-semibold text-violet hover:underline"
                      >
                        <FileText className="size-4" aria-hidden /> {s.fileName}
                        <span className="font-normal text-ink-soft">
                          {formatBytes(s.sizeBytes)}
                        </span>
                      </a>
                    )}
                    {s.linkUrl && (
                      <a
                        href={s.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="flex items-center gap-2 font-semibold break-all text-violet hover:underline"
                      >
                        <Link2 className="size-4 shrink-0" aria-hidden /> {s.linkUrl}
                      </a>
                    )}
                    {s.text && (
                      <p className="rounded-xl bg-mist p-3 whitespace-pre-line">{s.text}</p>
                    )}
                  </div>
                </div>
                <ReviewForm submissionId={s.id} feedback={s.feedback} />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
