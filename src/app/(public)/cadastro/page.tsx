import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/features/auth/register-form";
import { AuthFormFallback, AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Criar conta" };

export default function RegisterPage({ searchParams }: PageProps<"/cadastro">) {
  return (
    <AuthShell title="Criar conta" subtitle="Escolha como vai participar e cadastre seus dados.">
      <Suspense fallback={<AuthFormFallback />}>
        <RegisterWithRole searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function RegisterWithRole({ searchParams }: Pick<PageProps<"/cadastro">, "searchParams">) {
  const { como } = await searchParams;
  return <RegisterForm as={como === "palestrante" ? "speaker" : "member"} />;
}
