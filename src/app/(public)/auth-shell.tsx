import { BrandArt, Logo } from "@/components/logo";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid flex-1 lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-white p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <BrandArt priority className="mx-auto h-auto w-full max-w-md" />
        <div className="max-w-md">
          <p className="font-mono text-xs tracking-[0.25em] text-violet uppercase">
            IEEE Women in Engineering
          </p>
          <p className="mt-3 font-display text-3xl leading-tight font-bold text-ink">
            Cada aula, cada material e cada conquista num só lugar.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-4 lg:hidden">
            <BrandArt priority className="h-auto w-44" />
          </div>
          <h1 className="mb-6 font-display text-3xl font-bold">{title}</h1>
          {children}
        </div>
      </section>
    </main>
  );
}
