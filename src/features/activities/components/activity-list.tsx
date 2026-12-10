import { ChevronRight, ClipboardList, Star } from "lucide-react";
import Link from "next/link";
import { formatDateTime } from "@/lib/dates";
import type { UserActivity } from "../queries";
import { activityView } from "../rules";
import { StatusBadge } from "./status-badge";

export function ActivityList({ items, now }: { items: UserActivity[]; now: Date }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((a) => {
        const view = activityView(a, a.status, now);
        return (
          <li key={a.id}>
            <Link
              href={`/atividades/${a.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition hover:border-violet/40 hover:shadow-md hover:shadow-violet/5"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet/10 text-violet">
                <ClipboardList className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-base font-bold group-hover:text-violet">
                  {a.title}
                </span>
                <span className="mt-0.5 block truncate text-sm text-ink-soft">
                  {a.dueAt ? `Prazo: ${formatDateTime(a.dueAt)}` : "Sem prazo"}
                  {a.eventTitle && ` · ${a.eventTitle}`}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1.5">
                <StatusBadge view={view} />
                {a.points > 0 && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#8a6614]">
                    <Star className="size-3 fill-gold text-gold" aria-hidden /> {a.points} pts
                  </span>
                )}
              </span>
              <ChevronRight
                className="size-5 shrink-0 text-ink-soft/40 group-hover:text-violet"
                aria-hidden
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
