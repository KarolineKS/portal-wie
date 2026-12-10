import { cn } from "./cn";

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-xl",
  xl: "size-24 text-3xl",
  "2xl": "size-32 text-4xl",
};

/**
 * Foto de perfil, ou iniciais sobre o gradiente do logo.
 * `photo` é o `avatarKey`; a URL muda quando a foto muda, então o cache nunca mostra a antiga.
 */
export function Avatar({
  name,
  userId,
  photo,
  size = "md",
  className,
}: {
  name: string;
  userId?: string;
  photo?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const base = cn("shrink-0 rounded-full", sizes[size], className);
  if (photo && userId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- imagem servida pela nossa rota autenticada
      <img
        src={`/api/fotos/${userId}?v=${encodeURIComponent(photo)}`}
        alt=""
        className={cn(base, "object-cover")}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        base,
        "grid place-items-center bg-linear-135 from-iris via-violet to-orchid font-display font-bold text-white",
      )}
    >
      {initials(name)}
    </span>
  );
}
