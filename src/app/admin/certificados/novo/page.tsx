import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/ui/layout";
import { createCertificate } from "@/features/certificates/admin-actions";
import { CertificateForm } from "@/features/certificates/components/certificate-form";
import { listEventsForCertificateForm } from "@/features/certificates/queries";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Novo certificado · Admin" };

export default async function NewCertificatePage() {
  await requireAdmin();
  const events = await listEventsForCertificateForm();
  return (
    <>
      <PageHeader
        eyebrow="Certificados"
        title="Novo certificado"
        description="Ele fica como rascunho até você liberar. Enquanto isso, as participantes não veem."
      />
      <Card className="max-w-3xl p-6">
        <CertificateForm
          action={createCertificate}
          events={events}
          submitLabel="Criar certificado"
        />
      </Card>
    </>
  );
}
