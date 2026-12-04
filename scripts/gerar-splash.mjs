// Gera as telas de abertura do iPhone (public/splash) a partir de public/icons/icon-512.png.
// Uso: PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/gerar-splash.mjs  (depois comprima as imagens).
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
const root = process.cwd();
const icone = readFileSync(`${root}/public/icons/icon-512.png`).toString("base64");
const fonte = readFileSync(`${root}/public/fonts/Jakarta-Bold.ttf`).toString("base64");
// [largura css, altura css, escala]
const DEV = [[440,956,3],[430,932,3],[402,874,3],[393,852,3],[428,926,3],[390,844,3],[375,812,3],[414,896,3],[414,896,2],[414,736,3],[375,667,2]];
const html = `<!doctype html><html><head><style>
@font-face{font-family:J;src:url(data:font/ttf;base64,${fonte})}
html,body{margin:0;height:100%;background:#0E0C13}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;font-family:J,sans-serif;
background:radial-gradient(60% 40% at 50% 45%,rgba(169,139,255,.22),transparent 70%),#0E0C13}
img{width:112px;height:112px;border-radius:28px;box-shadow:0 18px 50px -10px rgba(169,139,255,.55)}
h1{margin:0;color:#F3F0FA;font-size:26px;letter-spacing:.3px}
p{margin:-14px 0 0;color:#C4BCD2;font-size:15px}
</style></head><body><img src="data:image/png;base64,${icone}"><h1>Sistema Dólar Mundial</h1><p>com Amanda Gomes</p></body></html>`;
const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const out = [];
for (const [w, h, s] of DEV) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s })).newPage();
  await p.setContent(html);
  await p.waitForTimeout(150);
  const nome = `iphone-${w * s}x${h * s}.png`;
  await p.screenshot({ path: `${root}/public/splash/${nome}` });
  out.push({ url: `/splash/${nome}`, media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${s}) and (orientation: portrait)` });
  await p.close();
}
writeFileSync(`${root}/src/lib/domain/splash.json`, JSON.stringify(out, null, 2) + "\n");
await b.close();
