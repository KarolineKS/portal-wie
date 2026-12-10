import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { listMemberDirectory } from "@/features/feed/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Participantes" };

export default async function DirectoryPage() {
  await requireUser();
  const members = await listMemberDirectory();

  return (
    <>
      <PageHeader
        eyebrow="Comunidade"
        title="Troca de LinkedIn"
        description={
          <>
            Quem colocou o LinkedIn no perfil aparece aqui. Para entrar na lista, preencha o seu em{" "}
            <Link href="/perfil" className="text-violet font-semibold">
              Meu perfil
            </Link>
            .
          </>
        }
      />
      {members.length === 0 ? (
        <EmptyState title="Ninguém adicionou o LinkedIn ainda" />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <li key={m.id} className="border-line flex flex-col rounded-2xl border bg-white p-5">
              <p className="font-display text-lg font-bold">{m.name}</p>
              {m.course && <p className="text-ink-soft text-sm">{m.course}</p>}
              {m.bio && <p className="mt-3 line-clamp-4 text-sm">{m.bio}</p>}
              <a
                href={m.linkedinUrl!}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-iris mt-auto pt-4 text-sm font-semibold hover:underline"
              >
                Conectar no LinkedIn →
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
