import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/public-config";
import { fetchComPrazo } from "@/lib/supabase/fetch-com-prazo";

/**
 * Renova a sessão do Supabase e protege /app e /admin.
 * A checagem de entitlement e de papel acontece no servidor (lib/auth),
 * aqui só barra quem não tem sessão.
 */
const PUBLIC_APP = ["/app/a01", "/app/a02", "/app/a03", "/app/cadastro"];

/** Repassa o caminho pro servidor (a checagem do acesso vencido deixa abertas só as aulas). */
function comCaminho(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-sdm-path", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export async function proxy(request: NextRequest) {
  let response = comCaminho(request);
  const url = SUPABASE_URL;
  const anon = SUPABASE_PUBLISHABLE_KEY;

  const supabase = createServerClient(url, anon, {
    global: { fetch: fetchComPrazo },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = comCaminho(request);
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Confere o JWT localmente (ES256) e renova a sessão se venceu; sem chamada de rede no caso comum.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims?.sub ? data.claims : null;

  const path = request.nextUrl.pathname;
  const isPublicApp = PUBLIC_APP.some((p) => path === p || path.startsWith(`${p}/`));
  const needsApp = path.startsWith("/app") && !isPublicApp;
  const needsAdmin = path.startsWith("/admin") && !path.startsWith("/admin/entrar");

  if (!user && (needsApp || needsAdmin)) {
    const to = request.nextUrl.clone();
    to.pathname = needsAdmin ? "/admin/entrar" : "/app/a01";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*"],
};
