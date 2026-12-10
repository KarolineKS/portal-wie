/** Regras das atividades, sem banco, para testar. */
import type { SubmissionStatus } from "@/db/schema";

export type ActivityView = "todo" | "submitted" | "changes_requested" | "approved" | "missed";

/**
 * Pode enviar ou editar a entrega?
 * - aprovada: nunca (os pontos já foram dados);
 * - ajustes pedidos: sempre, mesmo depois do prazo;
 * - de resto: só até o prazo.
 */
export function canSubmit(
  activity: { dueAt: Date | null },
  status: SubmissionStatus | null,
  now = new Date(),
) {
  if (status === "approved") return false;
  if (status === "changes_requested") return true;
  return !activity.dueAt || now <= activity.dueAt;
}

/** Situação que a participante vê na lista. */
export function activityView(
  activity: { dueAt: Date | null },
  status: SubmissionStatus | null,
  now = new Date(),
): ActivityView {
  if (status) return status;
  return activity.dueAt && now > activity.dueAt ? "missed" : "todo";
}

export const VIEW_LABEL: Record<ActivityView, string> = {
  todo: "A fazer",
  submitted: "Entregue",
  changes_requested: "Ajustes pedidos",
  approved: "Aprovada",
  missed: "Prazo encerrado",
};

/** Precisa ter pelo menos um tipo de entrega preenchido. */
export function hasContent(s: { text?: string; linkUrl?: string; hasFile: boolean }) {
  return !!s.text || !!s.linkUrl || s.hasFile;
}
