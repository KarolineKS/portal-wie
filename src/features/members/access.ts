export type MemberAccess = {
  role: "member" | "speaker" | "admin";
  adminParticipant: boolean;
};

export type AccessChoice = MemberAccess["role"] | "admin_member";

export function isParticipant(user: MemberAccess) {
  return user.role === "member" || (user.role === "admin" && user.adminParticipant);
}

export function accessChoice(user: MemberAccess): AccessChoice {
  return user.role === "admin" && user.adminParticipant ? "admin_member" : user.role;
}

export function roleFields(choice: AccessChoice): MemberAccess {
  return choice === "admin_member"
    ? { role: "admin", adminParticipant: true }
    : { role: choice, adminParticipant: false };
}

export const ROLE_CHOICES = [
  {
    value: "member",
    label: "Participante",
    hint: "Acompanha as aulas, pontua e concorre nos sorteios.",
  },
  {
    value: "admin",
    label: "Somente administradora",
    hint: "Organiza o programa e gerencia a equipe.",
  },
  {
    value: "admin_member",
    label: "Administradora e participante",
    hint: "Administra o portal e também participa da turma.",
  },
  {
    value: "speaker",
    label: "Palestrante",
    hint: "Responde perguntas e gerencia as próprias aulas.",
  },
] as const;
