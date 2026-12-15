import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui/layout";
import { EventForm } from "@/features/events/admin/event-form";
import { createTalk } from "@/features/events/speaker-actions";
import { requireSpeaker } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Nova palestra" };

export default async function NewTalkPage() {
  const user = await requireSpeaker();
  const df = await getDateFormat();
  return (
    <>
      <Link
        href="/palestrante"
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden /> Minhas palestras
      </Link>
      <div className="mt-4">
        <PageHeader
          title="Lançar palestra"
          description={
            user.role === "admin"
              ? "Como você é da organização, ela já entra publicada na agenda."
              : "Ela fica em análise até a organização aprovar. Enquanto isso, você já pode subir slides e materiais."
          }
        />
      </div>
      <Card className="max-w-3xl p-6">
        <EventForm
          action={createTalk}
          submitLabel="Lançar palestra"
          zoneName={df.zoneName()}
          organizer={false}
        />
      </Card>
    </>
  );
}
