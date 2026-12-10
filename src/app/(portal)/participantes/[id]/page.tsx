import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listAttendedEventIds } from "@/features/events/queries";
import { idSchema } from "@/features/events/schemas";
import { getUserPoints } from "@/features/points/queries";
import { ProfileCard } from "@/features/profile/components/profile-card";
import { getPublicProfile } from "@/features/profile/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Perfil" };

export default async function MemberProfilePage({ params }: PageProps<"/participantes/[id]">) {
  const viewer = await requireUser();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const profile = await getPublicProfile(id.data);
  if (!profile) notFound();
  const [points, attended] = await Promise.all([
    getUserPoints(profile.id),
    listAttendedEventIds(profile.id),
  ]);

  return (
    <div className="mx-auto max-w-xl">
      <Link href="/comunidade/membros" className="text-sm text-ink-soft hover:text-violet">
        ← Participantes
      </Link>
      <div className="mt-4">
        <ProfileCard profile={profile} points={points} attended={attended.size} />
      </div>
      {viewer.id === profile.id && (
        <p className="mt-4 text-center text-sm">
          <Link href="/perfil" className="font-semibold text-violet hover:underline">
            Editar meu perfil
          </Link>
        </p>
      )}
    </div>
  );
}
