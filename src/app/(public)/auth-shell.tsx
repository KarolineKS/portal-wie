import { Logo } from "@/components/logo";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid flex-1 lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="relative z-10 max-w-md">
          <p className="font-mono text-xs tracking-[0.25em] text-gold uppercase">
            IEEE Women in Engineering
          </p>
          <p className="mt-4 font-display text-4xl leading-tight font-bold">
            Cada aula, cada material e cada conquista num só lugar.
          </p>
        </div>
        <CircuitDecoration />
      </section>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="mb-6 font-display text-3xl font-bold">{title}</h1>
          {children}
        </div>
      </section>
    </main>
  );
}

function CircuitDecoration() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 400"
      className="absolute -right-24 -bottom-24 h-[28rem] w-[28rem] opacity-40"
      fill="none"
      strokeWidth="2"
    >
      <defs>
        <linearGradient id="trace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3d63dd" />
          <stop offset="1" stopColor="#b436c9" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="120" stroke="url(#trace)" />
      <circle cx="200" cy="200" r="70" stroke="url(#trace)" />
      {[0, 40, 80, 120, 160].map((y) => (
        <g key={y}>
          <path d={`M20 ${y + 60} H120 L150 ${y + 90}`} stroke="url(#trace)" />
          <circle cx="20" cy={y + 60} r="5" fill="#3d63dd" />
        </g>
      ))}
    </svg>
  );
}
