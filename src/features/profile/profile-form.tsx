"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { updateProfile } from "./actions";

type Props = {
  profile: {
    name: string;
    email: string;
    course: string | null;
    linkedinUrl: string | null;
    bio: string | null;
  };
};

export function ProfileForm({ profile }: Props) {
  const [state, action] = useActionState(updateProfile, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <Field
        label="Nome"
        name="name"
        defaultValue={fieldDefault(state, "name", profile.name)}
        required
        errors={errors.name}
      />
      <Field
        label="E-mail"
        name="email"
        defaultValue={profile.email}
        disabled
        hint="Para trocar o e-mail, fale com a organização."
      />
      <Field
        label="Curso"
        name="course"
        defaultValue={fieldDefault(state, "course", profile.course ?? "")}
        errors={errors.course}
      />
      <Field
        label="LinkedIn"
        name="linkedinUrl"
        type="url"
        placeholder="https://www.linkedin.com/in/seu-nome"
        defaultValue={fieldDefault(state, "linkedinUrl", profile.linkedinUrl ?? "")}
        hint="Aparece no seu perfil da comunidade para as outras participantes te adicionarem."
        errors={errors.linkedinUrl}
      />
      <Field label="Sobre você" name="bio" errors={errors.bio}>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={500}
          defaultValue={fieldDefault(state, "bio", profile.bio ?? "")}
          placeholder="Área de interesse, o que está estudando, no que pode ajudar…"
          className={inputClass}
        />
      </Field>
      <SubmitButton className="self-start">Salvar perfil</SubmitButton>
    </form>
  );
}
