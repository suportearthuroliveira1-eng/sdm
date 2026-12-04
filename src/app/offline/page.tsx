export const metadata = { title: "Sem internet" };

/**
 * Mostrada pelo service worker quando a página não carrega por falta de internet.
 * Funciona sem JavaScript do app (pode não estar no cache): link simples + um script pequeno
 * que recarrega sozinho quando a internet volta.
 */
export default function Offline() {
  return (
    <main data-screen="OFFLINE" className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center gap-5 px-6 pb-[max(env(safe-area-inset-bottom),28px)] pt-[max(env(safe-area-inset-top),34px)] text-center">
      <span className="grid size-20 place-items-center rounded-3xl border border-line bg-surface text-accent-2">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 8.5a15 15 0 0 1 20 0" opacity=".35" />
          <path d="M5 12a10.5 10.5 0 0 1 14 0" opacity=".35" />
          <path d="M8.5 15.5a5.5 5.5 0 0 1 7 0" />
          <circle cx="12" cy="19" r="1.2" fill="currentColor" />
          <path d="M3 3l18 18" />
        </svg>
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="m-0 text-[1.75rem] font-bold leading-tight">Sem internet agora</h1>
        <p className="m-0 text-base leading-relaxed text-text-2">Tudo o que você já fez está salvo. Quando a internet voltar, esta tela abre o app sozinha.</p>
      </div>
      <a href="/app" className="b1 no-underline">Tentar de novo</a>
      <p className="m-0 text-[0.875rem] text-muted">Dica: confira se o Wi-Fi ou os dados móveis estão ligados.</p>
      <script dangerouslySetInnerHTML={{ __html: `addEventListener("online",function(){location.href="/app"});` }} />
    </main>
  );
}
