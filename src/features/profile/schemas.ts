import { z } from "zod";

/** URL http(s) cujo domínio é `host` ou um subdomínio dele. */
const urlOnHost = (hosts: string[], example: string, label: string) =>
  z
    .url({ protocol: /^https?$/, error: `Cole o link completo, ex.: ${example}` })
    .refine((value) => {
      if (!URL.canParse(value)) return false;
      const host = new URL(value).hostname;
      return hosts.some((h) => host === h || host.endsWith(`.${h}`));
    }, `O link precisa ser do ${label}.`);

export const linkedinUrlSchema = urlOnHost(
  ["linkedin.com"],
  "https://www.linkedin.com/in/seu-nome",
  "LinkedIn",
);
export const lattesUrlSchema = urlOnHost(
  ["lattes.cnpq.br"],
  "http://lattes.cnpq.br/1234567890123456",
  "Lattes",
);
export const githubUrlSchema = urlOnHost(
  ["github.com"],
  "https://github.com/seu-usuario",
  "GitHub",
);
export const websiteUrlSchema = z.url({
  protocol: /^https?$/,
  error: "Cole o link completo, ex.: https://seusite.com",
});

export const profileSchema = z.object({
  name: z.string({ error: "Informe seu nome." }).trim().min(2, "Informe seu nome.").max(120),
  course: z.string().trim().max(120).optional(),
  headline: z.string().trim().max(120, "Máximo de 120 caracteres.").optional(),
  bio: z.string().trim().max(500, "Máximo de 500 caracteres.").optional(),
  linkedinUrl: linkedinUrlSchema.optional(),
  lattesUrl: lattesUrlSchema.optional(),
  githubUrl: githubUrlSchema.optional(),
  websiteUrl: websiteUrlSchema.optional(),
});
