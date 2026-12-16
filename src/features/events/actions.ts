"use server";

import { revalidatePath } from "next/cache";
import { type ActionState, fromZodError } from "@/lib/action-state";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { recordAttendance } from "@/features/points/service";
import { getEvent } from "./queries";
import { isCheckinOpen } from "./rules";
import { checkinSchema, idSchema } from "./schemas";

export async function checkIn(
  eventId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  if (!isParticipant(user)) return { error: "O check-in é exclusivo para participantes da turma." };
  const id = idSchema.safeParse(eventId);
  if (!id.success) return { error: "Evento inválido." };

  const parsed = checkinSchema.safeParse({ code: formData.get("code") ?? "" });
  if (!parsed.success) return fromZodError(parsed.error);

  const event = await getEvent(id.data);
  if (!event || event.status !== "published") return { error: "Evento não encontrado." };
  if (!event.checkinCode) return { error: "Este evento não tem check-in por código." };
  if (!isCheckinOpen(event)) return { error: "O check-in deste evento não está aberto agora." };
  if (parsed.data.code !== event.checkinCode) {
    return {
      error: "Código incorreto.",
      fieldErrors: { code: ["Confira o código com a organização."] },
    };
  }

  const created = await recordAttendance(user.id, event, "code");
  if (created === null) return { error: "Esta conta não participa da turma." };
  revalidatePath("/", "layout");
  return created
    ? { success: `Presença confirmada! +${event.points} pontos.` }
    : { success: "Sua presença já estava registrada." };
}
