import { MessageCircleQuestion, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { getDateFormat } from "@/lib/timezone";
import { deleteQuestion } from "../question-actions";
import type { Question } from "../queries";
import { AnswerForm, AskForm } from "./question-forms";

/** Perguntas para a palestra: lista, campo para perguntar e, para quem gerencia, campo para responder. */
export async function QuestionsPanel({
  eventId,
  questions,
  viewerId,
  canAnswer,
}: {
  eventId: string;
  questions: Question[];
  viewerId: string;
  canAnswer: boolean;
}) {
  const df = await getDateFormat();
  return (
    <div className="space-y-4">
      {!canAnswer && <AskForm eventId={eventId} />}
      {questions.length === 0 ? (
        <p className="flex items-center gap-2 rounded-(--radius-card) border border-dashed border-line p-4 text-sm text-ink-soft">
          <MessageCircleQuestion className="size-4" aria-hidden />
          {canAnswer
            ? "Nenhuma pergunta ainda."
            : "Ninguém perguntou ainda. Sua pergunta pode ajudar outras pessoas."}
        </p>
      ) : (
        <ul className="space-y-3">
          {questions.map((q) => (
            <li key={q.id} className="rounded-(--radius-card) border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <Avatar name={q.authorName} userId={q.authorId} photo={q.authorAvatar} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{q.authorName}</span>{" "}
                    <span className="text-xs text-ink-soft">{df.dateTime(q.createdAt)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line">{q.content}</p>
                  {q.answer ? (
                    <div className="mt-3 rounded-lg bg-mist p-3">
                      <p className="text-xs font-semibold text-violet">
                        Resposta{q.answeredByName ? ` de ${q.answeredByName}` : ""}
                      </p>
                      <p className="mt-1 text-sm whitespace-pre-line">{q.answer}</p>
                    </div>
                  ) : (
                    !canAnswer && (
                      <div className="mt-2">
                        <Badge>Aguardando resposta</Badge>
                      </div>
                    )
                  )}
                  {canAnswer && (
                    <div className="mt-3">
                      <AnswerForm questionId={q.id} current={q.answer} />
                    </div>
                  )}
                </div>
                {(q.authorId === viewerId || canAnswer) && (
                  <form action={deleteQuestion.bind(null, q.id)}>
                    <SubmitButton
                      variant="ghost"
                      pendingLabel="…"
                      confirm="Apagar esta pergunta?"
                      className="px-2"
                    >
                      <Trash2 className="size-4" aria-hidden />
                      <span className="sr-only">Apagar</span>
                    </SubmitButton>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
