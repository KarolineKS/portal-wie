import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Eyepiece } from "./eyepiece";
import { academyHeading } from "./fonts";
import "./auth.css";

/** Login e cadastro: a nebulosa da home numa ocular à esquerda e o formulário no papel. */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`access-screen ${academyHeading.variable}`}>
      <header className="access-header">
        <Logo tone="dark" />
        <Link href="/#programacao" className="access-back">
          <ArrowLeft size={16} aria-hidden />
          <span>
            Voltar<span className="access-back-detail"> à programação</span>
          </span>
        </Link>
      </header>
      <div className="access-plate">
        <Eyepiece />
      </div>
      <main className="access-paper">
        <div className="access-form">
          <h1>{title}</h1>
          {subtitle && <p className="access-subtitle">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthFormFallback() {
  return (
    <div role="status" className="animate-pulse space-y-4">
      <span className="sr-only">Carregando formulário…</span>
      <div className="h-12 rounded-lg bg-mist" />
      <div className="h-12 rounded-lg bg-mist" />
    </div>
  );
}
