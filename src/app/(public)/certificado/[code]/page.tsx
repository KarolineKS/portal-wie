import { BadgeCheck, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { getIssuedByCode } from "@/features/certificates/queries";
import { CODE_PATTERN, normalizeCertificateCode } from "@/features/certificates/rules";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Verificar certificado", robots: { index: false } };

/** Página pública: qualquer pessoa confere se o certificado foi emitido pelo portal. */
export default function VerifyCertificatePage({ params }: PageProps<"/certificado/[code]">) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-[#f7f5ff] px-5 py-16">
      <div aria-hidden className="circuit-bg absolute inset-0" />
      <div className="relative w-full max-w-lg">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Suspense
          fallback={
            <div
              className="h-72 animate-pulse rounded-(--radius-card) bg-white"
              aria-label="Verificando"
            />
          }
        >
          <Result params={params} />
        </Suspense>
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="font-semibold text-violet hover:underline">
            Conhecer a WIE Vision Academy
          </Link>
        </p>
      </div>
    </main>
  );
}

async function Result({ params }: { params: PageProps<"/certificado/[code]">["params"] }) {
  const df = await getDateFormat();
  const code = normalizeCertificateCode(decodeURIComponent((await params).code));
  const found = CODE_PATTERN.test(code) ? await getIssuedByCode(code) : null;
  return (
    <div className="overflow-hidden rounded-(--radius-card) border border-line bg-white">
      {found ? (
        <>
          <div className="brand-band flex items-center gap-3 p-6 text-white">
            <BadgeCheck className="size-8 text-gold" aria-hidden />
            <div>
              <p className="font-display text-xl font-extrabold">Certificado válido</p>
              <p className="text-sm text-white/85">Emitido pelo portal da WIE Vision Academy</p>
            </div>
          </div>
          <dl className="grid gap-5 p-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs text-ink-soft">Participante</dt>
              <dd className="font-display text-2xl font-extrabold">{found.holderName}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Certificado</dt>
              <dd className="font-semibold">{found.title}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Carga horária</dt>
              <dd className="font-semibold">{found.workloadHours} horas</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Emitido em</dt>
              <dd className="font-semibold">{df.date(found.issuedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">Código</dt>
              <dd className="font-mono font-semibold">{found.code}</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="flex flex-col items-center p-10 text-center">
          <XCircle className="size-10 text-danger" aria-hidden />
          <p className="mt-4 font-display text-xl font-extrabold">Certificado não encontrado</p>
          <p className="mt-2 text-sm text-ink-soft">
            Confira se o código <span className="font-mono font-semibold">{code}</span> foi digitado
            certo. Ele fica no canto inferior direito do PDF.
          </p>
        </div>
      )}
    </div>
  );
}
