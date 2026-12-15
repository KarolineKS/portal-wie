import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { CommunityHeader } from "@/features/feed/components/community-tabs";
import { ProfileLinks } from "@/features/profile/components/profile-links";
import { listDirectory } from "@/features/profile/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Participantes" };

export default async function DirectoryPage() {
  await requireUser();
  const members = await listDirectory();

  return (
    <>
      <CommunityHeader
        current="members"
        description={
          <>
            Quem colocou LinkedIn, Lattes, GitHub ou site no perfil aparece aqui. Para entrar na
            lista, edite{" "}
            <Link href="/perfil" className="font-medium text-violet hover:underline">
              Meu perfil
            </Link>
            .
          </>
        }
      />

      {members.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-soft">
          Ninguém adicionou links ainda. Seja a primeira: coloque seu LinkedIn ou Lattes no perfil.
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-soft">
            <span className="tabular">{members.length}</span>{" "}
            {members.length === 1 ? "participante" : "participantes"}
          </p>
          <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
            {members.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                <Link
                  href={`/participantes/${m.id}`}
                  className="group flex min-w-0 flex-1 basis-64 items-center gap-3"
                >
                  <Avatar name={m.name} userId={m.id} photo={m.avatarKey} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold group-hover:underline">
                      {m.name}
                    </span>
                    <span className="block truncate text-sm text-ink-soft">
                      {m.headline ?? m.course ?? "Participante"}
                    </span>
                  </span>
                </Link>
                <ProfileLinks profile={m} size="sm" />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
