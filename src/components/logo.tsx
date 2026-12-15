import Image from "next/image";
import Link from "next/link";
import { cn } from "@/components/ui/cn";
import logo from "../../public/brand/logo.png";
import mark from "../../public/brand/mark.png";

export function Logo({
  href = "/",
  compact = false,
  tone = "light",
}: {
  href?: string;
  compact?: boolean;
  /** `dark` para fundos escuros. */
  tone?: "light" | "dark";
}) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="WIE Vision Academy, início">
      <Image src={mark} alt="" width={32} height={32} priority className="size-8" />
      {!compact && (
        <span className="leading-tight whitespace-nowrap">
          <span
            className={cn(
              "block font-display text-base font-bold",
              tone === "dark" ? "text-white" : "text-ink",
            )}
          >
            WIE Vision
          </span>
          <span
            className={cn("block text-xs", tone === "dark" ? "text-white/60" : "text-ink-soft")}
          >
            Academy · IEEE WIE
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
