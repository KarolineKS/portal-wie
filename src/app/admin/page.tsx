import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/layout";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Administração" };

export default async function AdminHomePage() {
  await requireAdmin();
  return <PageHeader eyebrow="Administração" title="Visão geral" />;
}
