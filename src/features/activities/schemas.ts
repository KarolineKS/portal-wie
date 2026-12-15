import { z } from "zod";
import { APP_TIMEZONE, parseLocalDateTime } from "@/lib/dates";
import { httpUrl } from "@/lib/validation";

const checkbox = z
  .literal("on")
  .optional()
  .transform((v) => v === "on");

/** Valida o formulário de atividade; o prazo é lido no fuso de quem cadastra. */
export const activitySchemaIn = (timeZone: string) =>
  z
    .object({
      title: z.string({ error: "Informe o título." }).trim().min(3, "Informe o título.").max(160),
      instructions: z.string().trim().max(5000).optional(),
      eventId: z.uuid().optional(),
      dueDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
        .optional(),
      dueTime: z
        .string()
        .regex(/^\d{2}:\d{2}$/, "Hora inválida.")
        .optional(),
      points: z.coerce
        .number({ error: "Informe os pontos." })
        .int("Use um número inteiro.")
        .min(0, "Mínimo 0.")
        .max(1000, "Máximo 1000."),
      acceptsFile: checkbox,
      acceptsLink: checkbox,
      acceptsText: checkbox,
    })
    .transform(({ dueDate, dueTime, ...rest }, ctx) => {
      if (!rest.acceptsFile && !rest.acceptsLink && !rest.acceptsText) {
        ctx.addIssue({
          code: "custom",
          path: ["acceptsFile"],
          message: "Escolha pelo menos um tipo de entrega.",
        });
        return z.NEVER;
      }
      let dueAt: Date | null = null;
      if (dueDate) {
        dueAt = parseLocalDateTime(`${dueDate}T${dueTime ?? "23:59"}`, timeZone);
        if (!dueAt) {
          ctx.addIssue({ code: "custom", path: ["dueDate"], message: "Data inválida." });
          return z.NEVER;
        }
      }
      return {
        ...rest,
        eventId: rest.eventId ?? null,
        instructions: rest.instructions ?? null,
        dueAt,
      };
    });

export const activitySchema = activitySchemaIn(APP_TIMEZONE);

export const submissionSchema = z.object({
  text: z.string().trim().max(5000, "Máximo de 5000 caracteres.").optional(),
  linkUrl: httpUrl("Cole o link completo (com https://).").optional(),
});

export const reviewSchema = z
  .object({
    decision: z.enum(["approve", "changes"], { error: "Escolha aprovar ou pedir ajustes." }),
    feedback: z.string().trim().max(2000, "Máximo de 2000 caracteres.").optional(),
  })
  .refine((r) => r.decision === "approve" || !!r.feedback, {
    path: ["feedback"],
    message: "Explique o que precisa ajustar.",
  });
