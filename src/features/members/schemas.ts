import { z } from "zod";
import { emailSchema } from "@/features/auth/schemas";

export const accessSchema = z.enum(["member", "admin", "admin_member", "speaker"], {
  error: "Escolha o papel.",
});

const accountFields = {
  name: z.string().trim().min(2, "Informe o nome.").max(120),
  email: emailSchema,
  role: accessSchema,
};

export const newAccountSchema = z.object(accountFields);

export const staffSchema = z.object({
  ...accountFields,
  name: accountFields.name.optional(),
  role: accessSchema.exclude(["member"]),
});
