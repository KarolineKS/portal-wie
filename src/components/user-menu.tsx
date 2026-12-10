import Link from "next/link";
import { logout } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/dal";

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/entrar" className="text-violet text-sm font-semibold">
        Entrar
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-3 text-sm">
      {user.role === "admin" && (
        <Link
          href="/admin"
          className="border-orchid/30 text-orchid hover:bg-orchid rounded-full border px-3 py-1 font-semibold hover:text-white"
        >
          Admin
        </Link>
      )}
      <Link href="/perfil" className="text-ink hover:text-violet font-medium">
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
  return <div className="bg-line/70 h-5 w-28 animate-pulse rounded" aria-hidden />;
}
