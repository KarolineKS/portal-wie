"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const GUIDE = [
  {
    label: "Durante a aula",
    title: "Sala de aula e presença",
    text: "Na página da aula ficam o link da sala, o campo para digitar o código de check-in e as perguntas para a palestrante.",
    links: [
      { href: "/eventos", label: "Abrir agenda de aulas" },
      { href: "/calendario", label: "Consultar calendário" },
    ],
  },
  {
    label: "Entre as aulas",
    title: "Gravações e exercícios",
    text: "Reveja as gravações, baixe os slides e envie seus exercícios pelo portal. Na comunidade, você pode trocar dúvidas e descobertas com as outras participantes.",
    links: [
      { href: "/materiais", label: "Gravações e slides" },
      { href: "/atividades", label: "Minhas atividades" },
      { href: "/comunidade", label: "Abrir comunidade" },
    ],
  },
  {
    label: "Ao concluir",
    title: "Pontos e certificado",
    text: "Confira a pontuação das presenças e atividades. Quando a organização liberar o certificado, quem tiver as presenças exigidas pode baixar o PDF.",
    links: [
      { href: "/ranking", label: "Consultar ranking" },
      { href: "/certificados", label: "Meus certificados" },
    ],
  },
] as const;

export function ParticipantGuide() {
  const [step, setStep] = useState(0);
  const page = GUIDE[step];
  return (
    <section id="portal" className="guide-band" aria-labelledby="guide-heading">
      <div className="edition-width guide-layout">
        <div>
          <h2 id="guide-heading" className="edition-title">
            Guia da participante
          </h2>
          <fieldset className="guide-index">
            <legend className="sr-only">Escolha o momento do treinamento</legend>
            {GUIDE.map((item, i) => (
              <label key={item.label}>
                <input
                  type="radio"
                  name="guide-step"
                  checked={step === i}
                  onChange={() => setStep(i)}
                />
                <span>{item.label}</span>
                <span aria-hidden className="guide-indicator">
                  →
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="guide-page" aria-live="polite">
          <div>
            <h3>{page.title}</h3>
            <p>{page.text}</p>
          </div>
          <ul>
            {page.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>
                  {l.label}
                  <ArrowUpRight aria-hidden size={19} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
