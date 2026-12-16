import { eq } from "drizzle-orm";
import { LogOut, Mic, Shield } from "lucide-react";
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
          className="flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
        >
          <Mic className="size-4 text-ink-faint" aria-hidden />
          Área da palestrante
        </Link>
      )}
      {user.role === "admin" && (
        <Link
          href={area === "admin" ? "/painel" : "/admin"}
          className="flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
        >
          <Shield className="size-4 text-ink-faint" aria-hidden />
          {area === "admin" ? "Ir para o portal" : "Administração"}
        </Link>
      )}
      <div className="mt-2 flex items-center gap-2.5 border-t border-line px-1.5 pt-3">
        <Link href="/perfil" className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={user.name} userId={user.id} photo={me?.avatarKey} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
            <span className="tabular flex items-center gap-1 text-xs text-ink-soft">
              {user.role === "admin"
                ? user.adminParticipant
                  ? "Admin e participante"
                  : "Administradora"
                : user.role === "speaker"
                  ? "Palestrante"
                  : `${points} pontos`}
            </span>
          </span>
        </Link>
        <form action={logout}>
          <button
            type="submit"
            aria-label="Sair"
            title="Sair"
            className="rounded-md p-1.5 text-ink-faint hover:bg-mist hover:text-ink"
          >
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function SidebarUserFallback() {
  return <div className="h-11 animate-pulse rounded-md bg-mist" aria-hidden />;
}
