import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/register-form";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Criar conta" };

export default function RegisterPage() {
  return (
    <AuthShell title="Criar conta">
      <RegisterForm />
    </AuthShell>
  );
}
