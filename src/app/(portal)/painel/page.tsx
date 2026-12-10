import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/layout";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await requireUser();
  return <PageHeader eyebrow="Painel" title={`Oi, ${user.name.split(" ")[0]}!`} />;
}
