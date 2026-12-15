import type { Metadata } from "next";
import { Figtree, JetBrains_Mono, Montserrat } from "next/font/google";
import { TimeZoneSync } from "@/components/time-zone-sync";
import "./globals.css";

// Mesma família geométrica do material de divulgação do evento.
const display = Montserrat({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["300", "600", "700", "800", "900"],
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "WIE Vision Academy",
    template: "%s · WIE Vision Academy",
  },
  description:
    "Treinamento prático em Visão Computacional e PDI promovido pelo IEEE WIE: programação, gravações, atividades, ranking e comunidade.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        {children}
        <TimeZoneSync />
      </body>
    </html>
  );
}
