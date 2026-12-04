/*
 * Service worker do SDM (v2).
 * - Páginas: sempre da rede (com navigation preload); sem internet, mostra /offline.
 *   Nunca guarda página da aluna (os dados dela não ficam no aparelho).
 * - Arquivos do app (/_next/static, com hash no nome): cache primeiro, abrem na hora.
 * - Ícones, fontes, telas de abertura e imagens públicas: do cache e atualiza por trás.
 * - Versão nova: espera a aluna tocar em "Atualizar" (mensagem SKIP_WAITING), sem recarregar no meio de algo.
 * - Web Push: mostra a notificação e abre o app no lugar certo.
 */
const V = "v2";
const SHELL_CACHE = `sdm-shell-${V}`;
const STATIC_CACHE = `sdm-static-${V}`;
const MEDIA_CACHE = `sdm-media-${V}`;
const KEEP = [SHELL_CACHE, STATIC_CACHE, MEDIA_CACHE];
const SHELL = ["/offline", "/icons/icon-192.png", "/icons/icon-512.png", "/manifest.webmanifest"];
const MEDIA_MAX = 120;
const STATIC_MAX = 400;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("sdm-") && !KEEP.includes(k)).map((k) => caches.delete(k)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

async function aparar(nome, max) {
  const c = await caches.open(nome);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function cachePrimeiro(event, nome, max) {
  const hit = await caches.match(event.request);
  if (hit) return hit;
  const res = await fetch(event.request);
  if (res.ok && res.type === "basic") {
    const copia = res.clone();
    event.waitUntil(caches.open(nome).then((c) => c.put(event.request, copia)).then(() => aparar(nome, max)));
  }
  return res;
}

async function cacheEAtualiza(event, nome, max) {
  const c = await caches.open(nome);
  const hit = await c.match(event.request);
  const rede = fetch(event.request)
    .then((res) => {
      if (res.ok && res.type === "basic") return c.put(event.request, res.clone()).then(() => aparar(nome, max)).then(() => res);
      return res;
    })
    .catch(() => null);
  if (hit) {
    event.waitUntil(rede);
    return hit;
  }
  return (await rede) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const pre = await event.preloadResponse;
          if (pre) return pre;
          return await fetch(req);
        } catch {
          return (await caches.match("/offline")) || Response.error();
        }
      })(),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cachePrimeiro(event, STATIC_CACHE, STATIC_MAX));
    return;
  }
  if (/^\/(icons|splash|screenshots|fonts)\//.test(url.pathname) || url.pathname.startsWith("/api/publico/") || url.pathname === "/manifest.webmanifest") {
    event.respondWith(cacheEAtualiza(event, MEDIA_CACHE, MEDIA_MAX));
  }
});

self.addEventListener("push", (event) => {
  let data = { title: "SDM", body: "", url: "/app" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      lang: "pt-BR",
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/app";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) { c.navigate(url); return c.focus(); }
      return self.clients.openWindow(url);
    }),
  );
});
