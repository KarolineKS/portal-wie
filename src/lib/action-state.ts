import type { z } from "zod";

export type ActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** O que foi enviado. O React 19 limpa o formulário após o envio; assim ele volta preenchido. */
  values?: FormValues;
};

export type FormValues = Record<string, string | undefined>;

export const initialActionState: ActionState = {};

export function fromZodError(error: z.ZodError, values?: FormValues): ActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return { error: "Revise os campos destacados.", fieldErrors, values };
}

/** Converte FormData em objeto simples; campos vazios viram undefined. */
export function formToObject(formData: FormData): FormValues {
  const out: FormValues = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) {
      out[key] = value.trim() === "" ? undefined : value.trim();
    }
  }
  return out;
}

/** Valor inicial de um campo: o que foi enviado por último, senão o padrão. */
export function fieldDefault(state: ActionState, name: string, fallback?: string | number | null) {
  return state.values?.[name] ?? (fallback == null ? undefined : String(fallback));
}
