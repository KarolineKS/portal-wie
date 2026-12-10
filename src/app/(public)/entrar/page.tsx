import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <AuthShell title="Bem-vinda de volta" subtitle="Entre para ver suas aulas e seus pontos.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
