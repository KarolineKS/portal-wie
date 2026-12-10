import "server-only";
import bcrypt from "bcryptjs";

const ROUNDS = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, ROUNDS);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

// Hash fixo usado quando o e-mail não existe, para o tempo de resposta não revelar contas.
export const DUMMY_HASH = "$2b$12$M6VkpjuVGVno9LfdJ9y2LOT17f8E6dmY/4AwZGDlOnO4hI5l6kaCa";
