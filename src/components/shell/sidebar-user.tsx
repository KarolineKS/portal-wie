import { eq } from "drizzle-orm";
import { LogOut, Mic, Shield, Star } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { logout } from "@/features/auth/actions";
import { getUserPoints } from "@/features/points/queries";
import { getCurrentUser } from "@/lib/dal";

/** Cartão da usuária no rodapé do menu: perfil, pontos, troca de área e sair. */
export async function SidebarUser({ area }: { area: "portal" | "admin" }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const [points, [me]] = await Promise.all([
    getUserPoints(user.id),
    getDb().select({ avatarKey: users.avatarKey }).from(users).where(eq(users.id, user.id)),
  ]);

  return (
    <div className="space-y-2">
      {user.role === "speaker" && (
        <Link
          href="/palestrante"
          className="flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/8"
        >
          <Mic className="size-4 text-gold" aria-hidden />
          Área da palestrante
        </Link>
      )}
      {user.role === "admin" && (
        <Link
          href={area === "admin" ? "/painel" : "/admin"}
          className="flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/8"
        >
          <Shield className="size-4 text-orchid" aria-hidden />
          {area === "admin" ? "Ir para o portal" : "Administração"}
        </Link>
      )}
      <div className="flex items-center gap-3 rounded-2xl bg-white/6 p-3">
        <Link href="/perfil" className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={user.name} userId={user.id} photo={me?.avatarKey} size="md" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
            <span className="flex items-center gap-1 text-xs text-white/60">
              <Star className="size-3 fill-gold text-gold" aria-hidden /> {points} pontos
            </span>
          </span>
        </Link>
        <form action={logout}>
          <button
            type="submit"
            aria-label="Sair"
            title="Sair"
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function SidebarUserFallback() {
  return <div className="h-16 animate-pulse rounded-2xl bg-white/6" aria-hidden />;
}
