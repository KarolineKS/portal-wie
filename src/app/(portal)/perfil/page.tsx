import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui/layout";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { ProfileForm } from "@/features/profile/profile-form";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile] = await getDb()
    .select({
      name: users.name,
      email: users.email,
      course: users.course,
      linkedinUrl: users.linkedinUrl,
      bio: users.bio,
    })
    .from(users)
    .where(eq(users.id, user.id));

  return (
    <>
      <PageHeader eyebrow="Conta" title="Meu perfil" />
      <Card className="max-w-xl">
        <ProfileForm profile={profile} />
      </Card>
    </>
  );
}
