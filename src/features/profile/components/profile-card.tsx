import { Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { formatDate } from "@/lib/dates";
import { ProfileLinks, type ProfileLinksData } from "./profile-links";

export type ProfileCardData = ProfileLinksData & {
  name: string;
  course: string | null;
  headline: string | null;
  bio: string | null;
  createdAt: Date;
};

/** Cartão de perfil no estilo LinkedIn: faixa com o gradiente do logo, avatar, links. */
export function ProfileCard({
  profile,
  points,
  attended,
}: {
  profile: ProfileCardData;
  points: number;
  attended: number;
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white">
      <div aria-hidden className="h-24 brand-band" />
      <div className="px-6 pb-6">
        <Avatar name={profile.name} size="xl" className="-mt-12 ring-4 ring-white" />
        <h2 className="mt-3 font-display text-2xl font-bold">{profile.name}</h2>
        {profile.headline && <p className="mt-0.5 text-ink">{profile.headline}</p>}
        <p className="mt-1 text-sm text-ink-soft">
          {profile.course ? `${profile.course} · ` : ""}desde {formatDate(profile.createdAt)}
        </p>
        <dl className="mt-4 flex gap-6">
          <div>
            <dt className="text-xs text-ink-soft">Pontos</dt>
            <dd className="flex items-center gap-1 font-display text-xl font-bold">
              {points} <Star className="size-4 fill-gold text-gold" aria-hidden />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">Eventos</dt>
            <dd className="font-display text-xl font-bold">{attended}</dd>
          </div>
        </dl>
        {profile.bio && (
          <p className="mt-4 text-sm leading-relaxed whitespace-pre-line">{profile.bio}</p>
        )}
        <div className="mt-4">
          <ProfileLinks profile={profile} />
        </div>
      </div>
    </article>
  );
}
