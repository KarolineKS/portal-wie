import Link from "next/link";
import { Logo } from "@/components/logo";
import { buttonClass } from "./button";

export function RecoveryPage({
  missing = false,
  retry,
}: {
  missing?: boolean;
  retry?: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 py-6">
      <Logo />
      <div className="my-auto max-w-xl py-12">
        <h1 className="font-display text-4xl leading-tight font-bold tracking-tight">
          {missing ? "Página não encontrada" : "Não foi possível carregar a página"}
        </h1>
        <p className="mt-4 leading-relaxed text-ink-soft">
          {missing
            ? "Confira o endereço ou volte ao início para encontrar a programação."
            : "Tente carregar a página novamente em alguns instantes."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {retry && (
            <button type="button" className={buttonClass("primary")} onClick={retry}>
              Tentar novamente
            </button>
          )}
          <Link href="/" className={buttonClass(retry ? "secondary" : "primary")}>
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
