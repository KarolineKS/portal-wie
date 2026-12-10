import { z } from "zod";

export const linkedinUrlSchema = z
  .url({
    protocol: /^https?$/,
    error: "Cole o link completo do seu perfil, ex.: https://www.linkedin.com/in/seu-nome",
  })
  .refine((value) => {
    try {
      const host = new URL(value).hostname;
      return host === "linkedin.com" || host.endsWith(".linkedin.com");
    } catch {
      return false;
    }
  }, "O link precisa ser do LinkedIn.");

export const profileSchema = z.object({
  name: z.string({ error: "Informe seu nome." }).trim().min(2, "Informe seu nome.").max(120),
  course: z.string().trim().max(120).optional(),
  linkedinUrl: linkedinUrlSchema.optional(),
  bio: z.string().trim().max(500, "Máximo de 500 caracteres.").optional(),
});
