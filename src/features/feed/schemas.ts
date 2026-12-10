import { z } from "zod";
import { httpUrl } from "@/lib/validation";

export const postSchema = z.object({
  kind: z.enum(["insight", "linkedin", "oportunidade", "duvida"], { error: "Escolha o tipo." }),
  content: z
    .string({ error: "Escreva alguma coisa." })
    .trim()
    .min(2, "Escreva alguma coisa.")
    .max(3000, "Máximo de 3000 caracteres."),
  linkUrl: httpUrl().optional(),
});

export const commentSchema = z.object({
  content: z
    .string({ error: "Escreva o comentário." })
    .trim()
    .min(1, "Escreva o comentário.")
    .max(1000, "Máximo de 1000 caracteres."),
});
