import Link from "next/link";
import { logout } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/dal";

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/entrar" className="text-sm font-semibold text-violet">
        Entrar
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-3 text-sm">
      {user.role === "admin" && (
        <Link
          href="/admin"
          className="rounded-full border border-orchid/30 px-3 py-1 font-semibold text-orchid hover:bg-orchid hover:text-white"
        >
          Admin
        </Link>
      )}
      <Link href="/perfil" className="font-medium text-ink hover:text-violet">
        {user.name.split(" ")[0]}
      </Link>
      <form action={logout}>
        <button type="submit" className="text-ink-soft hover:text-danger">
          Sair
        </button>
      </form>
    </div>
  );
}

export function UserMenuFallback() {
  return <div className="h-5 w-28 animate-pulse rounded bg-line/70" aria-hidden />;
}
