import { Barlow_Semi_Condensed } from "next/font/google";

/** Títulos das páginas públicas (home, login e cadastro). Carregada uma vez e reaproveitada. */
export const academyHeading = Barlow_Semi_Condensed({
  weight: "600",
  subsets: ["latin"],
  variable: "--academy-heading",
});
