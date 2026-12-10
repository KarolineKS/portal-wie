export type NavIcon =
  | "home"
  | "calendar"
  | "agenda"
  | "library"
  | "community"
  | "users"
  | "trophy"
  | "gift"
  | "admin"
  | "plus"
  | "docs"
  | "raffle"
  | "members"
  | "tasks"
  | "award";

export type NavItem = { href: string; label: string; icon: NavIcon; exact?: boolean };

export const memberNav: NavItem[] = [
  { href: "/painel", label: "Início", icon: "home" },
  { href: "/eventos", label: "Agenda", icon: "agenda" },
  { href: "/calendario", label: "Calendário", icon: "calendar" },
  { href: "/materiais", label: "Aulas e materiais", icon: "library" },
  { href: "/atividades", label: "Atividades", icon: "tasks" },
  { href: "/ranking", label: "Ranking", icon: "trophy" },
  { href: "/sorteios", label: "Sorteios", icon: "gift" },
  { href: "/certificados", label: "Certificados", icon: "award" },
  { href: "/comunidade", label: "Comunidade", icon: "community", exact: true },
  { href: "/comunidade/membros", label: "Participantes", icon: "users" },
];

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Visão geral", icon: "admin", exact: true },
  { href: "/admin/eventos", label: "Eventos e aulas", icon: "agenda" },
  { href: "/admin/atividades", label: "Atividades e entregas", icon: "tasks" },
  { href: "/admin/materiais", label: "Documentos gerais", icon: "docs" },
  { href: "/admin/sorteios", label: "Sorteios", icon: "raffle" },
  { href: "/admin/certificados", label: "Certificados", icon: "award" },
  { href: "/admin/membros", label: "Participantes e pontos", icon: "members" },
];
