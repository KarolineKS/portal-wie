import Image from "next/image";
import Link from "next/link";
import logo from "../../public/brand/logo.png";
import mark from "../../public/brand/mark.png";

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="WIE Vision Academy, início">
      <Image src={mark} alt="" width={40} height={40} priority className="size-10" />
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-base font-bold text-ink">WIE Vision</span>
          <span className="block font-mono text-[10px] tracking-[0.2em] text-violet uppercase">
            Academy
          </span>
        </span>
      )}
    </Link>
  );
}

/** Logo completo, para áreas com espaço (página inicial, login). */
export function BrandArt({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src={logo}
      alt="Logo da WIE Vision Academy: um olho com circuitos e o perfil de uma mulher na íris"
      sizes="(min-width: 1024px) 480px, 80vw"
      priority={priority}
      className={className}
    />
  );
}
