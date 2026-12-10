import { z } from "zod";

export const raffleSchema = z.object({
  title: z.string({ error: "Informe o título." }).trim().min(3, "Informe o título.").max(160),
  prize: z.string({ error: "Informe o prêmio." }).trim().min(2, "Informe o prêmio.").max(200),
  description: z.string().trim().max(2000).optional(),
  minPoints: z.coerce.number().int("Use um número inteiro.").min(0, "Mínimo 0.").default(0),
  winnersCount: z.coerce
    .number({ error: "Informe quantas ganhadoras." })
    .int("Use um número inteiro.")
    .min(1, "Pelo menos 1.")
    .max(50, "Máximo 50."),
  eventId: z.uuid().optional(),
});
