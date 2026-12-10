"use client";

import { inputBaseClass } from "@/components/ui/form";
import { setRole } from "../admin-actions";

const ROLES = [
  { value: "member", label: "Participante" },
  { value: "speaker", label: "Palestrante" },
  { value: "admin", label: "Administradora" },
] as const;

/** Mudar a opção já salva. Pede confirmação antes de dar ou tirar acesso de admin. */
export function RoleSelect({ userId, name, role }: { userId: string; name: string; role: string }) {
  return (
    <form action={setRole.bind(null, userId)}>
      <label htmlFor={`role-${userId}`} className="sr-only">
        Papel de {name}
      </label>
      <select
        id={`role-${userId}`}
        name="role"
        defaultValue={role}
        className={`w-40 ${inputBaseClass} py-2`}
        onChange={(e) => {
          const next = e.currentTarget.value;
          const touchesAdmin = next === "admin" || role === "admin";
          if (
            touchesAdmin &&
            !window.confirm(
              `Mudar o acesso de ${name} para "${ROLES.find((r) => r.value === next)?.label}"?`,
            )
          ) {
            e.currentTarget.value = role;
            return;
          }
          e.currentTarget.form?.requestSubmit();
        }}
      >
        {ROLES.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
    </form>
  );
}
