"use client";

import Image from "next/image";
import { useState } from "react";
import {
  CHANNELS,
  ChannelMask,
  SpecimenCaption,
  type Channel,
} from "@/features/site/components/specimen";
import nebula from "../../../public/site/ngc-3132.webp";

/** A nebulosa vista por uma ocular redonda, com a mesma troca de canais da home. */
export function Eyepiece() {
  const [channel, setChannel] = useState<Channel>(CHANNELS[0]);
  return (
    <figure className="eyepiece">
      <div className="eyepiece-lens">
        <Image
          src={nebula}
          alt="Nebulosa do Anel Sul vista pelo telescópio Webb."
          fill
          preload
          sizes="(min-width: 900px) 30rem, 6rem"
        />
        <ChannelMask channel={channel} />
      </div>
      <SpecimenCaption
        name="eyepiece-channel"
        channel={channel}
        onChange={setChannel}
        className="eyepiece-caption"
      />
    </figure>
  );
}
