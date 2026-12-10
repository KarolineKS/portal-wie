import { z } from "zod";

export const certificateSchema = z
  .object({
    title: z.string({ error: "Informe o título." }).trim().min(3, "Informe o título.").max(120),
    description: z
      .string({ error: "Descreva a participação." })
      .trim()
      .min(10, "Descreva a participação.")
      .max(400, "Máximo de 400 caracteres."),
    workloadHours: z.coerce
      .number({ error: "Informe a carga horária." })
      .int("Use horas inteiras.")
      .min(1, "Mínimo 1 hora.")
      .max(1000),
    minAttendances: z.coerce
      .number({ error: "Informe o mínimo de presenças." })
      .int()
      .min(0, "Mínimo 0."),
    signerName: z.string({ error: "Quem assina?" }).trim().min(2, "Quem assina?").max(120),
    signerRole: z.string({ error: "Informe o cargo." }).trim().min(2, "Informe o cargo.").max(120),
    eventIds: z.array(z.uuid()),
  })
  .refine((c) => c.minAttendances <= c.eventIds.length, {
    path: ["minAttendances"],
    message: "O mínimo de presenças não pode passar do número de aulas marcadas.",
  });
