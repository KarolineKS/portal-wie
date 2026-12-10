import { z } from "zod";
import { parseLocalDateTime } from "@/lib/dates";
import { httpUrl } from "@/lib/validation";
import { normalizeCode } from "./rules";

const localDateTime = (label: string) =>
  z.string({ error: `Informe ${label}.` }).transform((value, ctx) => {
    const date = parseLocalDateTime(value);
    if (!date) {
      ctx.addIssue({ code: "custom", message: `Data inválida em ${label}.` });
      return z.NEVER;
    }
    return date;
  });

export const eventSchema = z
  .object({
    title: z.string({ error: "Informe o título." }).trim().min(3, "Informe o título.").max(160),
    description: z.string().trim().max(5000).optional(),
    location: z.string().trim().max(200).optional(),
    meetingUrl: httpUrl("Link inválido.").optional(),
    startsAt: localDateTime("o início"),
    endsAt: localDateTime("o fim"),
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
  .refine((e) => e.endsAt > e.startsAt, {
    path: ["endsAt"],
    message: "O fim precisa ser depois do início.",
  });

export type EventInput = z.infer<typeof eventSchema>;

export const checkinSchema = z.object({
  code: z
    .string({ error: "Digite o código." })
    .transform(normalizeCode)
    .pipe(z.string().min(1, "Digite o código.")),
});

export const idSchema = z.uuid();
