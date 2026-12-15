"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Field, inputClass } from "./form";

export function PasswordField({
  label,
  name,
  hint,
  errors,
  ...input
}: {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, "autoComplete" | "minLength" | "required">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field label={label} name={name} hint={hint} errors={errors}>
      <div className="relative">
        <input
          {...input}
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          spellCheck={false}
          autoCapitalize="none"
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={errors?.length ? name + "-error" : hint ? name + "-hint" : undefined}
          className={inputClass + " pr-12"}
        />
        <button
          type="button"
          aria-controls={name}
          aria-label={(visible ? "Ocultar " : "Mostrar ") + label.toLowerCase()}
          onClick={() => setVisible((value) => !value)}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-ink-soft hover:text-violet"
        >
          <Icon aria-hidden className="size-[18px]" />
        </button>
      </div>
    </Field>
  );
}
