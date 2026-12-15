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

const newPassword = z
  .string({ error: "Crie uma senha." })
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(128);

export const registerSchema = z.object({
  name: z.string({ error: "Informe seu nome." }).trim().min(2, "Informe seu nome.").max(120),
  email: emailSchema,
  password: newPassword,
  course: z.string().trim().max(120).optional(),
  /** Só dá para escolher participante ou palestrante; admin é dado pela organização. */
  role: z.enum(["member", "speaker"]).default("member"),
});

export const changePasswordSchema = z
  .object({
    current: z.string({ error: "Informe a senha atual." }).min(1, "Informe a senha atual."),
    password: newPassword,
    confirm: z.string({ error: "Repita a nova senha." }),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "As senhas não são iguais.",
  });
