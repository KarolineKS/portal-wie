"use client";

import { useActionState, useRef, useState } from "react";
import { Field, FormMessage } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault } from "@/lib/action-state";
import { saveAccount, type StaffState } from "../admin-actions";
import { ROLE_CHOICES } from "../access";

/** Adiciona uma administradora ou palestrante pelo e-mail. */
export function StaffForm({ mode = "staff" }: { mode?: "create" | "staff" }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(async (prev: StaffState, fd: FormData) => {
    const result = await saveAccount(mode, prev, fd);
    if (result.success) formRef.current?.reset();
    return result;
  }, {} as StaffState);
  const e = state.fieldErrors ?? {};
  const role = fieldDefault(state, "role") ?? (mode === "create" ? "member" : "admin");

  return (
    <div className="space-y-4">
      <form ref={formRef} action={action} className="grid gap-4">
        <Field
          label="E-mail"
          name="email"
          type="email"
          autoComplete="off"
          required
          defaultValue={fieldDefault(state, "email")}
          errors={e.email}
        />
        <Field
          label="Nome"
          name="name"
          autoComplete="off"
          defaultValue={fieldDefault(state, "name")}
          required={mode === "create"}
          hint={mode === "staff" ? "Só para quem ainda não tem conta." : undefined}
          errors={e.name}
        />
        <fieldset>
          <legend className="text-sm font-medium">Papel</legend>
          <div className="mt-2 grid gap-2">
            {ROLE_CHOICES.filter((r) => mode === "create" || r.value !== "member").map((r) => (
              <label
                key={r.value}
                className="flex cursor-pointer gap-3 rounded-lg border border-line p-3 has-checked:border-violet has-checked:bg-violet/5"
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
        <div className="flex items-center gap-3">
          <SubmitButton pendingLabel="Salvando…">
            {mode === "create" ? "Criar conta" : "Adicionar à equipe"}
          </SubmitButton>
        </div>
      </form>

      {state.tempPassword ? (
        <TempPassword email={state.createdEmail!} password={state.tempPassword} />
      ) : (
        <FormMessage state={state} />
      )}
    </div>
  );
}

function TempPassword({ email, password }: { email: string; password: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Acesso ao portal WIE Vision Academy\nE-mail: ${email}\nSenha provisória: ${password}\nTroque a senha em Meu perfil depois de entrar.`;
  return (
    <div role="status" className="rounded-lg border border-success/30 bg-success/5 p-4 text-sm">
      <p className="font-medium text-ink">Conta criada. Envie estes dados para ela:</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-ink-soft">E-mail</dt>
        <dd>{email}</dd>
        <dt className="text-ink-soft">Senha provisória</dt>
        <dd className="font-mono">{password}</dd>
      </dl>
      <p className="mt-2 text-xs text-ink-soft">
        A senha aparece só agora. Ela pode trocar em Meu perfil depois de entrar.
      </p>
      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}
        className="mt-3 text-sm font-medium text-violet hover:underline"
      >
        {copied ? "Copiado" : "Copiar mensagem"}
      </button>
    </div>
  );
}
