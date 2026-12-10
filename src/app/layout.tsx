import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono, Montserrat } from "next/font/google";
import "./globals.css";

// Mesma família geométrica do material de divulgação do evento.
const display = Montserrat({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const body = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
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
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
