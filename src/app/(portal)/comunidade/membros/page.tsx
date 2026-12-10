import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { ProfileLinks } from "@/features/profile/components/profile-links";
import { listDirectory } from "@/features/profile/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Participantes" };

export default async function DirectoryPage() {
  await requireUser();
  const members = await listDirectory();

  return (
    <>
      <PageHeader
        eyebrow="Comunidade"
        title="Participantes"
        description={
          <>
            Conecte-se pelo LinkedIn, Lattes, GitHub ou site. Para aparecer aqui, adicione um link
            em{" "}
            <Link href="/perfil" className="font-semibold text-violet hover:underline">
              Meu perfil
            </Link>
            .
          </>
        }
      />
      {members.length === 0 ? (
        <EmptyState title="Ninguém adicionou links ainda">
          Seja a primeira: coloque seu LinkedIn ou Lattes no perfil.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-soft"
            >
              <Link href={`/participantes/${m.id}`} className="group flex items-center gap-3">
                <Avatar name={m.name} userId={m.id} photo={m.avatarKey} size="lg" />
                <span className="min-w-0">
                  <span className="block truncate font-display text-lg font-bold group-hover:text-violet">
                    {m.name}
                  </span>
                  <span className="block truncate text-sm text-ink-soft">
                    {m.headline ?? m.course ?? "Participante"}
                  </span>
                </span>
              </Link>
              {m.bio && <p className="mt-3 line-clamp-3 text-sm">{m.bio}</p>}
              <div className="mt-auto pt-4">
                <ProfileLinks profile={m} size="sm" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
