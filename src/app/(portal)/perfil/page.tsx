import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui/layout";
import { listAttendedEventIds } from "@/features/events/queries";
import { getUserPoints } from "@/features/points/queries";
import { PasswordForm } from "@/features/auth/password-form";
import { AvatarForm } from "@/features/profile/components/avatar-form";
import { ProfileCard } from "@/features/profile/components/profile-card";
import { ProfileForm } from "@/features/profile/profile-form";
import { getOwnProfile } from "@/features/profile/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, points, attended] = await Promise.all([
    getOwnProfile(user.id),
    getUserPoints(user.id),
    listAttendedEventIds(user.id),
  ]);

  return (
    <>
      <PageHeader
        title="Meu perfil"
        description="Seu cartão aparece na comunidade. Os links ajudam as outras participantes a te encontrar."
      />
      <div className="grid items-start gap-6 xl:grid-cols-[22rem_1fr]">
        <div className="space-y-3 xl:sticky xl:top-6">
          <ProfileCard
            profile={profile}
            points={points}
            attended={attended.size}
            footer={<AvatarForm hasPhoto={!!profile.avatarKey} />}
          />
          <Link
            href={`/participantes/${user.id}`}
            className="block text-center text-sm font-semibold text-violet hover:underline"
          >
            Ver como as outras veem
          </Link>
        </div>
        <div className="space-y-6">
          <Card className="p-6">
            <ProfileForm profile={profile} />
          </Card>
          <Card className="p-6">
            <h2 className="font-semibold">Senha</h2>
            <p className="mt-0.5 mb-4 text-sm text-ink-soft">
              Recebeu uma senha provisória da organização? Troque por uma sua.
            </p>
            <PasswordForm />
          </Card>
        </div>
      </div>
    </>
  );
}
