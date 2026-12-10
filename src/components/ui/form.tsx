import { cn } from "./cn";

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-soft/60 focus:border-iris focus:outline-none focus:ring-2 focus:ring-iris/20";

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
  className?: string;
  children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>;

/** Campo com label, dica e erro. Passe `children` para usar outro controle (select, textarea). */
export function Field({ label, name, hint, errors, className, children, ...input }: FieldProps) {
  const describedBy = errors?.length ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children ?? (
        <input
          id={name}
          name={name}
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={describedBy}
          className={inputClass}
          {...input}
        />
      )}
      {hint && !errors?.length && (
        <p id={`${name}-hint`} className="text-xs text-ink-soft">
          {hint}
        </p>
      )}
      {errors?.map((e) => (
        <p key={e} id={`${name}-error`} className="text-xs text-danger">
          {e}
        </p>
      ))}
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
