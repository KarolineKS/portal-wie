"use client";

import { Select } from "@/components/ui/select";
import { setRole } from "../admin-actions";

const ROLES = [
  { value: "member", label: "Participante" },
  { value: "speaker", label: "Palestrante" },
  { value: "admin", label: "Administradora" },
] as const;

/** Mudar a opção já salva. Pede confirmação antes de dar ou tirar acesso de admin. */
export function RoleSelect({ userId, name, role }: { userId: string; name: string; role: string }) {
  return (
    <form action={setRole.bind(null, userId)} className="w-44">
      <Select
        name="role"
        aria-label={`Papel de ${name}`}
        defaultValue={role}
        options={[...ROLES]}
        onChange={(next, input) => {
          const touchesAdmin = next === "admin" || role === "admin";
          const label = ROLES.find((r) => r.value === next)?.label;
          if (touchesAdmin && !window.confirm(`Mudar o acesso de ${name} para "${label}"?`)) {
            return false;
          }
          input.form?.requestSubmit();
        }}
      />
    </form>
  );
}
