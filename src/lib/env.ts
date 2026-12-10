import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.url(),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET precisa ter pelo menos 32 caracteres"),
  UPLOAD_DIR: z.string().default("./storage/uploads"),
  UPLOAD_MAX_MB: z.coerce.number().int().positive().default(20),
  /** Vídeos sobem por outra rota, sem o limite das Server Actions. */
  UPLOAD_VIDEO_MAX_MB: z.coerce.number().int().positive().default(2048),
});

let cached: z.infer<typeof schema> | undefined;

/** Variáveis de ambiente validadas. Lido sob demanda para não quebrar o build sem `.env`. */
export function env() {
  if (!cached) {
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
      throw new Error(`Variáveis de ambiente inválidas:\n${issues.join("\n")}`);
    }
    cached = parsed.data;
  }
  return cached;
}
