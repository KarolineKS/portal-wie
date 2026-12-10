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
      <label htmlFor={name} className="text-ink text-sm font-medium">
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
        <p id={`${name}-hint`} className="text-ink-soft text-xs">
          {hint}
        </p>
      )}
      {errors?.map((e) => (
        <p key={e} id={`${name}-error`} className="text-danger text-xs">
          {e}
        </p>
      ))}
    </div>
  );
}

export function FormMessage({ state }: { state?: { error?: string; success?: string } }) {
  if (state?.error)
    return (
      <p role="alert" className="bg-danger/10 text-danger rounded-xl px-3 py-2 text-sm">
        {state.error}
      </p>
    );
  if (state?.success)
    return (
      <p role="status" className="bg-success/10 text-success rounded-xl px-3 py-2 text-sm">
        {state.success}
      </p>
    );
  return null;
}
