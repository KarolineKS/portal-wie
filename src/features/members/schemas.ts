import { z } from "zod";
import { emailSchema } from "@/features/auth/schemas";

/** Papéis que a administração dá a alguém da equipe. */
export const STAFF_ROLES = [
  {
    value: "admin",
    label: "Administradora",
    hint: "Cadastra eventos, materiais, pontos e a equipe.",
  },
  {
    value: "speaker",
    label: "Palestrante",
    hint: "Responde perguntas e gerencia as próprias aulas.",
  },
] as const;

export const staffSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome.").max(120).optional(),
  email: emailSchema,
  role: z.enum(["admin", "speaker"], { error: "Escolha o papel." }),
});
