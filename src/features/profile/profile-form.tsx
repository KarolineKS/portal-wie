"use client";

import { useActionState } from "react";
import { Field, FormMessage, inputClass } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { fieldDefault, initialActionState } from "@/lib/action-state";
import { updateProfile } from "./actions";

export type ProfileFormData = {
  name: string;
  email: string;
  course: string | null;
  headline: string | null;
  bio: string | null;
  linkedinUrl: string | null;
  lattesUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="grid gap-x-8 gap-y-4 border-t border-line pt-6 first:border-0 first:pt-0 md:grid-cols-[14rem_1fr]">
      <legend className="sr-only">{title}</legend>
      <div>
        <p className="font-display text-base font-bold">{title}</p>
        <p className="mt-1 text-sm text-ink-soft">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function ProfileForm({ profile }: { profile: ProfileFormData }) {
  const [state, action] = useActionState(updateProfile, initialActionState);
  const e = state.fieldErrors ?? {};
  const v = (name: keyof ProfileFormData) => fieldDefault(state, name, profile[name] ?? "");

  return (
    <form action={action} className="flex flex-col gap-6">
      <FormMessage state={state} />

      <Section title="Sobre você" description="Aparece no seu perfil e nas suas publicações.">
        <Field label="Nome" name="name" defaultValue={v("name")} required errors={e.name} />
        <Field
          label="E-mail"
          name="email"
          defaultValue={profile.email}
          disabled
          hint="Para trocar, fale com a organização."
        />
        <Field
          label="Curso"
          name="course"
          placeholder="Engenharia de Computação"
          defaultValue={v("course")}
          errors={e.course}
        />
        <Field
          label="Título"
          name="headline"
          placeholder="IA, robótica e sistemas embarcados"
          maxLength={120}
          defaultValue={v("headline")}
          errors={e.headline}
        />
        <Field label="Bio" name="bio" errors={e.bio} className="sm:col-span-2">
          <textarea
            id="bio"
            name="bio"
            rows={4}
            maxLength={500}
            defaultValue={v("bio")}
            placeholder="O que você estuda, no que tem interesse, no que pode ajudar…"
            className={inputClass}
          />
        </Field>
      </Section>

      <Section
        title="Links"
        description="As outras participantes veem esses links na comunidade. Deixe vazio o que não quiser mostrar."
      >
        <Field
          label="LinkedIn"
          name="linkedinUrl"
          type="url"
          placeholder="https://www.linkedin.com/in/seu-nome"
          defaultValue={v("linkedinUrl")}
          errors={e.linkedinUrl}
        />
        <Field
          label="Currículo Lattes"
          name="lattesUrl"
          type="url"
          placeholder="http://lattes.cnpq.br/0000000000000000"
          defaultValue={v("lattesUrl")}
          errors={e.lattesUrl}
        />
        <Field
          label="GitHub"
          name="githubUrl"
          type="url"
          placeholder="https://github.com/seu-usuario"
          defaultValue={v("githubUrl")}
          errors={e.githubUrl}
        />
        <Field
          label="Site ou portfólio"
          name="websiteUrl"
          type="url"
          placeholder="https://seusite.com"
          defaultValue={v("websiteUrl")}
          errors={e.websiteUrl}
        />
      </Section>

      <div className="flex justify-end border-t border-line pt-6">
        <SubmitButton pendingLabel="Salvando…">Salvar perfil</SubmitButton>
      </div>
    </form>
  );
}
