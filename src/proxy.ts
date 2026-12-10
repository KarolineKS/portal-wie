import { type NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "wie_session";

/**
 * Checagem otimista: sem cookie de sessão, manda para o login.
 * A verificação real (cookie válido, papel de admin) acontece na DAL (src/lib/dal.ts).
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/entrar";
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/painel/:path*",
    "/perfil/:path*",
    "/participantes/:path*",
    "/palestrante/:path*",
    "/eventos/:path*",
    "/calendario/:path*",
    "/materiais/:path*",
    "/comunidade/:path*",
    "/ranking/:path*",
    "/sorteios/:path*",
    "/admin/:path*",
    "/api/arquivos/:path*",
    "/api/entregas/:path*",
    "/api/certificados/:path*",
    "/certificados/:path*",
    "/atividades/:path*",
  ],
};
