import { cn } from "./cn";

/** Base sem largura, para combinar com `w-20`, `w-44` etc. sem conflito. */
export const inputBaseClass =
  "rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint transition-colors aria-invalid:border-danger focus:border-violet focus:outline-none focus:ring-3 focus:ring-violet/15 disabled:bg-mist disabled:text-ink-soft";
export const inputClass = `w-full ${inputBaseClass}`;

type FieldProps = {
  label: string;
  name: string;
  /** Use quando dois formulários na mesma página têm campos com o mesmo nome. */
  id?: string;
  hint?: string;
  errors?: string[];
  className?: string;
  children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>;

/** Campo com label, dica e erro. Passe `children` para usar outro controle (select, textarea). */
export function Field({
  label,
  name,
  id = name,
  hint,
  errors,
  className,
  children,
  ...input
}: FieldProps) {
  const describedBy = errors?.length ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children ?? (
        <input
          id={id}
          name={name}
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={describedBy}
          className={inputClass}
          {...input}
        />
      )}
      {hint && !errors?.length && (
        <p id={`${id}-hint`} className="text-xs text-ink-soft">
          {hint}
        </p>
      )}
      {Boolean(errors?.length) && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {errors?.join(" ")}
        </p>
      )}
    </div>
  );
}

export function FormMessage({ state }: { state?: { error?: string; success?: string } }) {
  if (state?.error)
    return (
      <p role="alert" className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">
        {state.error}
      </p>
    );
  if (state?.success)
    return (
      <p role="status" className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">
        {state.success}
      </p>
    );
  return null;
}
