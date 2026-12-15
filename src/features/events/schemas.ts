import { z } from "zod";
import { APP_TIMEZONE, parseLocalDateTime } from "@/lib/dates";
import { httpUrl } from "@/lib/validation";
import { normalizeCode } from "./rules";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

/** Valida o formulário de evento; data e horas são lidas no fuso de quem cadastra. */
export const eventSchemaIn = (timeZone: string) =>
  z
    .object({
      title: z.string({ error: "Informe o título." }).trim().min(3, "Informe o título.").max(160),
      description: z.string().trim().max(5000).optional(),
      location: z.string().trim().max(200).optional(),
      meetingUrl: httpUrl("Link inválido.").optional(),
      date: z.string({ error: "Escolha a data." }).regex(DATE_RE, "Escolha a data."),
      startTime: z.string({ error: "Informe a hora de início." }).regex(TIME_RE, "Hora inválida."),
      endTime: z.string({ error: "Informe a hora de término." }).regex(TIME_RE, "Hora inválida."),
      points: z.coerce
        .number({ error: "Informe os pontos." })
        .int("Use um número inteiro.")
        .min(0, "Mínimo 0.")
        .max(1000, "Máximo 1000."),
      checkinCode: z
        .string()
        .transform(normalizeCode)
        .pipe(z.string().regex(/^[A-Z0-9]{4,12}$/, "Use de 4 a 12 letras ou números."))
        .optional(),
    })
    .transform(({ date, startTime, endTime, ...rest }, ctx) => {
      const startsAt = parseLocalDateTime(`${date}T${startTime}`, timeZone);
      const endsAt = parseLocalDateTime(`${date}T${endTime}`, timeZone);
      if (!startsAt || !endsAt) {
        ctx.addIssue({ code: "custom", path: ["date"], message: "Data inválida." });
        return z.NEVER;
      }
      if (endsAt <= startsAt) {
        ctx.addIssue({
          code: "custom",
          path: ["endTime"],
          message: "O término precisa ser depois do início.",
        });
        return z.NEVER;
      }
      return { ...rest, startsAt, endsAt };
    });

export const eventSchema = eventSchemaIn(APP_TIMEZONE);

export type EventInput = z.infer<typeof eventSchema>;

export const checkinSchema = z.object({
  code: z
    .string({ error: "Digite o código." })
    .transform(normalizeCode)
    .pipe(z.string().min(1, "Digite o código.")),
});

export const idSchema = z.uuid();
