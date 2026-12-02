import { AppShell } from "@/components/app/app-shell";
import { getAdmin } from "@/lib/auth/admin";
import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/auth/session";
import { passoPendente } from "@/lib/domain/onboarding";
import { configFluxo } from "@/lib/server/config-app";
import { marcaApp } from "@/lib/server/marca";

/** Ações com IA (ficha, oferta, capítulos) podem levar 10–40 s: sem isso a Vercel corta antes. */
export const maxDuration = 60;

export default async function TabsLayout({ children }: LayoutProps<"/app">) {
  const [{ student, vencido }, admin, fluxo, marca] = await Promise.all([requireStudent(), getAdmin(), configFluxo(), marcaApp()]);
  // Primeiro acesso obrigatório (Admin → Fluxo do app): sem terminar, não entra no app.
  if (fluxo.onboardingObrigatorio && !admin && !vencido) {
    const falta = passoPendente(student, fluxo);
    if (falta) redirect(falta);
  }
  return (
    <AppShell nome={student.nome} isAdmin={Boolean(admin)} marca={marca}>
      {children}
    </AppShell>
  );
}
