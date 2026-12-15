"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import channelB from "../../../../public/site/channel-b.webp";
import channelG from "../../../../public/site/channel-g.webp";
import channelR from "../../../../public/site/channel-r.webp";

const CHANNELS = [
  { key: "R", image: channelR, dx: -1, dy: -0.45 },
  { key: "G", image: channelG, dx: 0.15, dy: 0.8 },
  { key: "B", image: channelB, dx: 1, dy: -0.3 },
];

export function ChannelStage({ children }: { children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const [automatic, setAutomatic] = useState(35);
  const [manual, setManual] = useState<number | null>(null);
  const alignment = manual ?? automatic;
  useEffect(() => {
    if (manual !== null) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.current?.getBoundingClientRect();
      if (!rect) return;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.6)));
      setAutomatic(preference.matches ? 100 : Math.round(35 + 65 * progress));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    preference.addEventListener("change", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      preference.removeEventListener("change", queue);
      cancelAnimationFrame(frame);
    };
  }, [manual]);

  return (
    <section className="edition-cover" ref={section} aria-labelledby="academy-title">
      <div className="edition-width cover-spread">
        <div className="cover-copy">{children}</div>
        <figure className="cover-experiment">
          <div
            className="channel-plate"
            role="img"
            aria-label="Marca da Academy recomposta a partir dos canais vermelho, verde e azul"
          >
            {CHANNELS.map((l) => (
              <Image
                key={l.key}
                src={l.image}
                alt=""
                preload
                sizes="(min-width: 1000px) 45vw, 88vw"
                style={{
                  transform: `translate(${(100 - alignment) * 0.115 * l.dx}%, ${(100 - alignment) * 0.115 * l.dy}%)`,
                }}
              />
            ))}
          </div>
          <figcaption>
            <label htmlFor="channel-alignment">Alinhar canais RGB</label>
            <input
              id="channel-alignment"
              type="range"
              min={0}
              max={100}
              value={alignment}
              onChange={(e) => setManual(Number(e.target.value))}
              aria-valuetext={alignment + "% de alinhamento"}
            />
            <output htmlFor="channel-alignment">{alignment}%</output>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
