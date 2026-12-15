"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormMessage } from "@/components/ui/form";
import { PasswordField } from "@/components/ui/password-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { register } from "./actions";

const ROLES = [
  { value: "member", label: "Vou participar", hint: "Assisto às aulas, faço check-in e pontuo." },
  {
    value: "speaker",
    label: "Vou palestrar",
    hint: "Lanço minha palestra, publico materiais e respondo perguntas.",
  },
] as const;

/** `as` vem de `/cadastro?como=palestrante`, o link que a organização manda para as palestrantes. */
export function RegisterForm({ as = "member" }: { as?: "member" | "speaker" }) {
  const [state, action] = useActionState(register, initialActionState);
  const role = fieldDefault(state, "role") ?? as;

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Como você vai entrar?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className="flex cursor-pointer gap-3 rounded-lg border border-line bg-white p-3 has-checked:border-violet has-checked:bg-violet/5"
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                defaultChecked={role === r.value}
                className="mt-0.5 accent-violet"
              />
              <span>
                <span className="block text-sm font-medium">{r.label}</span>
                <span className="block text-xs text-ink-soft">{r.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field
        label="Nome"
        name="name"
        defaultValue={fieldDefault(state, "name")}
        autoComplete="name"
        required
        errors={state.fieldErrors?.name}
      />
      <Field
        label="E-mail"
        name="email"
        defaultValue={fieldDefault(state, "email")}
        type="email"
        autoComplete="email"
        required
        errors={state.fieldErrors?.email}
      />
      <Field
        label="Curso ou área"
        name="course"
        defaultValue={fieldDefault(state, "course")}
        placeholder="Ex.: Engenharia de Computação"
        errors={state.fieldErrors?.course}
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="new-password"
        hint="Pelo menos 8 caracteres."
        required
        minLength={8}
        errors={state.fieldErrors?.password}
      />
      <SubmitButton variant="brand" pendingLabel="Criando conta…" className="mt-2 min-h-12 w-full">
        Criar conta
      </SubmitButton>
      <p className="text-center text-sm text-ink-soft">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-semibold text-violet hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
