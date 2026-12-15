import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { ProfileLinks } from "@/features/profile/components/profile-links";
import type { Speaker } from "../queries";

/** Cartão de palestrante, no estilo de site de conferência. */
export function SpeakerCard({
  speaker,
  tone = "light",
}: {
  speaker: Speaker;
  tone?: "light" | "dark";
}) {
  return (
    <article
      className={cn(
        "flex flex-col items-center rounded-(--radius-card) p-6 text-center",
        tone === "light" ? "border border-line bg-white" : "border border-white/10 bg-white/5",
      )}
    >
      <Avatar
        name={speaker.name}
        userId={speaker.id}
        photo={speaker.avatarKey}
        size="xl"
        className="ring-4 ring-violet/20"
      />
      <h3 className="mt-4 font-display text-lg font-bold">{speaker.name}</h3>
      {(speaker.headline || speaker.course) && (
        <p className={cn("mt-1 text-sm", tone === "light" ? "text-ink-soft" : "text-white/60")}>
          {speaker.headline ?? speaker.course}
        </p>
      )}
      {tone === "light" && (
        <div className="mt-4">
          <ProfileLinks profile={speaker} size="sm" />
        </div>
      )}
    </article>
  );
}

/** Linha compacta "Com: foto + nome", para listas de eventos. */
export function SpeakerChips({ speakers }: { speakers: Speaker[] }) {
  if (!speakers.length) return null;
  return (
    <span className="flex items-center gap-2">
      <span className="flex -space-x-2">
        {speakers.slice(0, 3).map((s) => (
          <Avatar
            key={s.id}
            name={s.name}
            userId={s.id}
            photo={s.avatarKey}
            size="xs"
            className="ring-2 ring-white"
          />
        ))}
      </span>
      <span className="truncate">{speakers.map((s) => s.name.split(" ")[0]).join(", ")}</span>
    </span>
  );
}
