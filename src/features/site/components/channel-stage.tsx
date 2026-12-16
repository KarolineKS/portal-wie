"use client";

import Image from "next/image";
import { useState } from "react";
import nebula from "../../../../public/site/ngc-3132.webp";
import { CHANNELS, ChannelMask, SpecimenCaption, type Channel } from "./specimen";

export function ChannelStage({ children }: { children: React.ReactNode }) {
  const [channel, setChannel] = useState<Channel>(CHANNELS[0]);

  return (
    <section className="edition-cover" aria-labelledby="academy-title">
      <div className="edition-width cover-spread">
        <div className="cover-copy">{children}</div>
        <figure className="cover-experiment">
          <div className="channel-plate">
            <Image
              src={nebula}
              alt="Anéis de poeira alaranjada em torno do centro azul da nebulosa do Anel Sul."
              fill
              preload
              sizes="(min-width: 1280px) 690px, (min-width: 800px) 56vw, 100vw"
            />
            <ChannelMask channel={channel} />
          </div>
          <SpecimenCaption name="cover-channel" channel={channel} onChange={setChannel} />
        </figure>
      </div>
    </section>
  );
}
