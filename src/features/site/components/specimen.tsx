"use client";

import { cn } from "@/components/ui/cn";
import "./specimen.css";

export const CHANNELS = [
  { id: "RGB", name: "Imagem colorida", color: "white" },
  { id: "R", name: "Canal vermelho", color: "red" },
  { id: "G", name: "Canal verde", color: "lime" },
  { id: "B", name: "Canal azul", color: "blue" },
] as const;

export type Channel = (typeof CHANNELS)[number];

const CREDIT_URL = "https://science.nasa.gov/asset/webb/southern-ring-nebula-nircam-image/";

/** Multiplicar a foto por vermelho, verde ou azul deixa só aquele canal visível. */
export function ChannelMask({ channel }: { channel: Channel }) {
  return <span className="channel-mask" aria-hidden style={{ backgroundColor: channel.color }} />;
}

/** Legenda da foto da nebulosa, com os botões que trocam o canal exibido. */
export function SpecimenCaption({
  name,
  channel,
  onChange,
  className,
}: {
  /** Nome do grupo de botões; precisa ser único na página. */
  name: string;
  channel: Channel;
  onChange: (channel: Channel) => void;
  className?: string;
}) {
  return (
    <figcaption className={cn("specimen-caption", className)}>
      <div className="specimen-title">
        <strong>Nebulosa do Anel Sul</strong>
        <a href={CREDIT_URL} target="_blank" rel="noopener noreferrer">
          NASA, ESA, CSA, STScI
        </a>
      </div>
      <fieldset className="channel-controls">
        <legend>Explorar canais</legend>
        <div>
          {CHANNELS.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name={name}
                value={item.id}
                aria-label={item.name}
                checked={channel.id === item.id}
                onChange={() => onChange(item)}
              />
              <span>{item.id}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </figcaption>
  );
}
