import Image from "next/image";
import mark from "../../../../public/brand/mark.png";
import { APP_TIMEZONE } from "@/lib/dates";
import type { PublicProgramItem } from "../queries";

const dateFmt = new Intl.DateTimeFormat("pt-BR", {
  timeZone: APP_TIMEZONE,
  weekday: "short",
  day: "2-digit",
  month: "short",
});
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const timeFmt = new Intl.DateTimeFormat("pt-BR", {
  timeZone: APP_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Credencial de evento (crachá com cordão), com a próxima aula da programação.
 * É a peça que dá cara de evento à entrada do portal.
 */
export function EventPass({
  next,
  holder = "Seu nome aqui",
}: {
  next?: PublicProgramItem;
  holder?: string;
}) {
  return (
    <div className="relative mx-auto w-full max-w-[22rem]" aria-hidden>
      {/* cordão */}
      <div className="mx-auto h-24 w-10 bg-linear-180 from-violet/0 via-violet to-orchid [clip-path:polygon(30%_0,70%_0,100%_100%,0_100%)]" />
      <div className="mx-auto -mt-1 h-4 w-14 rounded-b-md bg-ink" />
      <div className="relative -mt-1 rotate-[-2deg] overflow-hidden rounded-[2rem] bg-white shadow-2xl ring-1 shadow-violet/30 ring-line">
        <div className="mx-auto mt-3 h-2 w-16 rounded-full bg-mist ring-1 ring-line" />
        <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl p-4 text-white brand-band">
          <Image
            src={mark}
            alt=""
            width={44}
            height={44}
            className="size-11 rounded-full ring-2 ring-white/60"
          />
          <div className="leading-tight">
            <p className="font-display text-lg font-extrabold">WIE Vision Academy</p>
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/85 uppercase">
              IEEE Women in Engineering
            </p>
          </div>
        </div>
        <div className="px-6 pt-5 pb-6">
          <p className="font-mono text-[10px] tracking-[0.25em] text-violet uppercase">
            Participante
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink">{holder}</p>
          <div className="mt-5 rounded-2xl border border-dashed border-line p-4">
            <p className="font-mono text-[10px] tracking-[0.2em] text-ink-soft uppercase">
              Próxima aula
            </p>
            {next ? (
              <>
                <p className="mt-1 font-display text-base font-bold text-ink">{next.title}</p>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {capitalize(dateFmt.format(next.startsAt).replace(/\./g, ""))} ·{" "}
                  {timeFmt.format(next.startsAt)}
                </p>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">A programação sai em breve.</p>
            )}
          </div>
          <div className="mt-5 flex items-end justify-between">
            <div className="flex gap-[3px]">
              {Array.from({ length: 22 }, (_, i) => (
                <span
                  key={i}
                  className="w-[3px] rounded-full bg-ink"
                  style={{ height: 14 + ((i * 7) % 18) }}
                />
              ))}
            </div>
            <span className="font-mono text-[10px] text-ink-soft">2026 · 2027</span>
          </div>
        </div>
      </div>
    </div>
  );
}
