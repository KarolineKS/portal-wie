import { count, gte } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/layout";
import { getDb } from "@/db";
import { events, materials, users } from "@/db/schema";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Administração" };

export default async function AdminHomePage() {
  await requireAdmin();
  const db = getDb();
  const [[members], [upcoming], [files]] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(events).where(gte(events.endsAt, new Date())),
    db.select({ n: count() }).from(materials),
  ]);

  const stats = [
    { label: "Contas cadastradas", value: members.n, href: "/admin/membros" },
    { label: "Eventos por vir", value: upcoming.n, href: "/admin/eventos" },
    { label: "Materiais publicados", value: files.n, href: "/admin/materiais" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Administração"
        title="Visão geral"
        actions={
          <Link href="/admin/eventos/novo" className={buttonClass("primary")}>
            Novo evento
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="transition hover:border-iris/50">
              <p className="font-display text-4xl font-extrabold">{s.value}</p>
              <p className="mt-1 text-sm text-ink-soft">{s.label}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
