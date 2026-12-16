import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { getEvent } from "@/features/events/queries";
import { idSchema } from "@/features/events/schemas";
import { canManageEvent } from "@/features/speakers/access";
import { requireUser } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Código da aula" };

/** Tela para projetar na aula: o código grande e onde digitar. Só admin e palestrante da aula. */
export default function ProjectCodePage({ params }: PageProps<"/codigo/[id]">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-white" />}>
      <ProjectedCode params={params} />
    </Suspense>
  );
}

async function ProjectedCode({ params }: { params: PageProps<"/codigo/[id]">["params"] }) {
  const user = await requireUser();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const event = await getEvent(id.data);
  if (!event) notFound();
  if (!(await canManageEvent(user, event.id))) redirect("/painel");
  const df = await getDateFormat();

  return (
    <main className="flex min-h-dvh flex-col bg-white px-8 py-8">
      <Logo />
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="text-xl text-ink-soft">{event.title}</p>
        <p className="mt-2 text-2xl font-medium sm:text-3xl">
          Marque sua presença no portal com o código
        </p>
        <p className="mt-10 font-mono text-[clamp(4rem,16vw,12rem)] leading-none font-semibold tracking-[0.15em] text-violet-strong">
          {event.checkinCode ?? "—"}
        </p>
        <p className="mt-10 max-w-xl text-lg text-ink-soft">
          Entre no portal, abra a aula de {df.date(event.startsAt)} e digite o código em “Marque sua
          presença”.
          {event.points > 0 && ` Vale ${event.points} pontos.`}
        </p>
      </div>
    </main>
  );
}
