import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Badge, EmptyState, PageHeader } from "@/components/ui/layout";
import { listEventsForAdmin } from "@/features/events/queries";
import { eventPhase } from "@/features/events/rules";
import { requireAdmin } from "@/lib/dal";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "Eventos · Admin" };

export default async function AdminEventsPage() {
  await requireAdmin();
  const events = await listEventsForAdmin();
  const now = new Date();

  return (
    <>
      <PageHeader
        eyebrow="Administração"
        title="Eventos"
        actions={
          <Link href="/admin/eventos/novo" className={buttonClass("primary")}>
            Novo evento
          </Link>
        }
      />
      {events.length === 0 ? (
        <EmptyState title="Nenhum evento cadastrado">
          Crie o primeiro evento para ele aparecer na agenda das participantes.
        </EmptyState>
      ) : (
        <div className="border-line overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist text-ink-soft font-mono text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Quando</th>
                <th className="px-4 py-3 font-medium">Evento</th>
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 text-right font-medium">Presenças</th>
              </tr>
            </thead>
            <tbody className="divide-line divide-y">
              {events.map((e) => (
                <tr key={e.id} className="hover:bg-mist/50">
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                    {formatDateTime(e.startsAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/eventos/${e.id}`} className="hover:text-violet font-medium">
                      {e.title}
                    </Link>
                    {eventPhase(e, now) === "live" && (
                      <span className="ml-2">
                        <Badge tone="orchid">agora</Badge>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{e.checkinCode ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-mono">{e.attendanceCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
