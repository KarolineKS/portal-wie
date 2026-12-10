import Image from "next/image";
import Link from "next/link";

/** Troque o arquivo em public/brand/ pelo logo oficial e ajuste o caminho aqui. */
export const LOGO_SRC = "/brand/logo.svg";

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="WIE Vision Academy, início">
      <Image src={LOGO_SRC} alt="" width={44} height={30} priority />
      {!compact && (
        <span className="leading-tight">
          <span className="font-display text-ink block text-base font-bold">WIE Vision</span>
          <span className="text-violet block font-mono text-[10px] tracking-[0.2em] uppercase">
            Academy
          </span>
        </span>
      )}
    </Link>
  );
}
