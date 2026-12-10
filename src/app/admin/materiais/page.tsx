import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui/layout";
import { listGeneralMaterials } from "@/features/events/queries";
import { addMaterial } from "@/features/materials/actions";
import { MaterialForm } from "@/features/materials/components/material-form";
import { MaterialList } from "@/features/materials/components/material-list";
import { requireAdmin } from "@/lib/dal";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Documentos gerais · Admin" };

export default async function AdminMaterialsPage() {
  await requireAdmin();
  const materials = await listGeneralMaterials();

  return (
    <>
      <PageHeader
        eyebrow="Administração"
        title="Documentos gerais"
        description="Arquivos que não são de uma aula específica: regulamento, edital, guia de boas-vindas…"
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <MaterialForm
            action={addMaterial.bind(null, null)}
            eventId={null}
            maxMb={env().UPLOAD_MAX_MB}
            videoMaxMb={env().UPLOAD_VIDEO_MAX_MB}
            kinds={["file", "link"]}
          />
        </Card>
        {materials.length > 0 && <MaterialList items={materials} canDelete />}
      </div>
    </>
  );
}
