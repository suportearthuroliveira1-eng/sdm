import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/admin";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { AdminNav } from "./nav";

/** Ações com IA (ficha, oferta, capítulos) podem levar 10–40 s: sem isso a Vercel corta antes. */
export const maxDuration = 60;

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin SDM" }, robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-dvh bg-bg lg:flex">
      <AdminNav
        email={admin.email}
        papel={admin.papel}
        rodape={
          <>
            <a href="/app" className="ab2 no-underline">Ver o app da aluna</a>
            <SignOutButton to="/admin/entrar" className="ab2" />
          </>
        }
      />
      <main className="box-border flex min-w-0 flex-1 flex-col gap-5 px-8 pb-10 pt-7 max-sm:px-4 max-sm:pt-5">{children}</main>
    </div>
  );
}
