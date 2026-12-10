import { z } from "zod";

export const emailSchema = z
  .string({ error: "Informe seu e-mail." })
  .trim()
  .toLowerCase()
  .pipe(z.email("E-mail inválido."));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Informe sua senha." }).min(1, "Informe sua senha."),
});

export const registerSchema = z.object({
  name: z.string({ error: "Informe seu nome." }).trim().min(2, "Informe seu nome.").max(120),
  email: emailSchema,
  password: z
    .string({ error: "Crie uma senha." })
    .min(8, "A senha precisa ter pelo menos 8 caracteres.")
    .max(128),
  course: z.string().trim().max(120).optional(),
});
