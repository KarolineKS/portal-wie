"use client";

import { Select } from "@/components/ui/select";
import { accessChoice, ROLE_CHOICES, type MemberAccess } from "../access";
import { setRole } from "../admin-actions";

/** Administradoras podem mudar a própria participação e manter acesso à gestão. */
export function RoleSelect({
  member,
  self,
}: {
  member: MemberAccess & { id: string; name: string };
  self: boolean;
}) {
  const role = accessChoice(member);
  const options = self
    ? ROLE_CHOICES.filter((r) => r.value === "admin" || r.value === "admin_member")
    : [...ROLE_CHOICES];
  return (
    <form action={setRole.bind(null, member.id)} className="w-56 max-w-full">
      <Select
        key={role}
        name="role"
        aria-label={self ? "Seu papel na turma" : `Papel de ${member.name}`}
        defaultValue={role}
        options={options}
        onChange={(next, input) => {
          if (next.startsWith("admin") !== role.startsWith("admin")) {
            const label = options.find((r) => r.value === next)?.label;
            if (!window.confirm(`Mudar o acesso de ${member.name} para "${label}"?`)) return false;
          }
          input.form?.requestSubmit();
        }}
      />
    </form>
  );
}
