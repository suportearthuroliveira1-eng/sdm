/**
 * E-mails de entrega do acesso, no visual do app (fundo #0E0C13, cartão #17141F, lilás #A98BFF,
 * Plus Jakarta Sans). HTML de e-mail: tabelas e estilo inline (Gmail e Outlook ignoram <style> e flex).
 * Puro (sem servidor): dá pra testar e pré-visualizar no admin.
 */
import { primeiroNome } from "@/lib/domain/nome";
import { dataCurta } from "@/lib/domain/acesso";

export type TipoCompra = "sdm" | "oculto";

export type DadosEmailAcesso = {
  nome: string;
  email: string;
  /** link de acesso (uso único) ou, pra quem já tem senha, o endereço de entrar */
  link: string;
  /** true: ela ainda não tem senha (link cria a senha). false: já usa o app. */
  primeiraVez: boolean;
  compra: TipoCompra;
  /** até quando (null = sem prazo) */
  ate: Date | null;
  dias: number;
  horasLink: number;
  appUrl: string;
  icone?: string | null;
  nomeAmanda?: string | null;
};

const C = { bg: "#0E0C13", card: "#17141F", line: "#2A2535", accent: "#A98BFF", ink: "#140F1F", text: "#F3F0FA", muted: "#C4BCD2", amber: "#F5C66B" };
const FONTE = "'Plus Jakarta Sans', 'Segoe UI', Helvetica, Arial, sans-serif";

export function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function absoluto(appUrl: string, src?: string | null) {
  if (!src) return null;
  if (/^https:\/\//.test(src)) return src;
  return src.startsWith("/") ? `${appUrl.replace(/\/$/, "")}${src}` : null;
}

function oQueLibera(compra: TipoCompra) {
  return compra === "oculto" ? "o País Oculto e o app do SDM" : "o app do SDM";
}

export function emailAcesso(d: DadosEmailAcesso): { assunto: string; html: string; texto: string } {
  const nome = primeiroNome(d.nome) || "Oi";
  const ate = d.ate ? dataCurta(d.ate) : null;
  const prazo = ate ? `por ${d.dias} dias, até ${ate}` : "sem prazo";
  const libera = oQueLibera(d.compra);
  const icone = absoluto(d.appUrl, d.icone);
  const amanda = d.nomeAmanda || "Amanda Gomes";

  const assunto = d.primeiraVez
    ? d.compra === "oculto" ? "Seu acesso ao País Oculto chegou" : "Seu acesso ao SDM chegou"
    : d.compra === "oculto" ? "País Oculto liberado no seu app" : "Seu acesso ao SDM foi renovado";
  const titulo = d.primeiraVez ? `${nome}, seu acesso chegou` : `${nome}, sua compra foi liberada`;
  const intro = d.primeiraVez
    ? `Sua compra foi aprovada e ${libera} já está liberado pra você ${prazo}.`
    : `Sua compra foi aprovada. ${libera.charAt(0).toUpperCase()}${libera.slice(1)} ${ate ? `fica liberado até ${ate}` : "está liberado"} na mesma conta que você já usa.`;
  const botao = d.primeiraVez ? "Criar minha senha e entrar" : d.compra === "oculto" ? "Abrir o País Oculto" : "Entrar no app";

  const passos = d.primeiraVez
    ? [
        ["1", "Toque no botão acima", "Ele abre o app já com o seu e-mail."],
        ["2", "Crie a sua senha", "Uma senha só sua, com pelo menos 8 letras ou números."],
        ["3", "Pronto", "Das próximas vezes, entre com este e-mail e a sua senha."],
      ]
    : [
        ["1", "Toque no botão acima", "Ele abre a tela de entrar do app."],
        ["2", "Entre como sempre", "Com este e-mail e a senha que você já criou."],
      ];

  const linhaPasso = ([n, t, s]: string[]) => `
<tr><td style="padding:0 0 14px 0;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td valign="top" width="34" style="width:34px;">
      <div style="width:28px;height:28px;line-height:28px;border-radius:14px;background:${C.accent};color:${C.ink};font-family:${FONTE};font-size:14px;font-weight:800;text-align:center;">${n}</div>
    </td>
    <td valign="top" style="padding-left:10px;font-family:${FONTE};">
      <div style="font-size:15px;font-weight:700;color:${C.text};line-height:1.35;">${t}</div>
      <div style="font-size:14px;color:${C.muted};line-height:1.45;">${s}</div>
    </td>
  </tr></table>
</td></tr>`;

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="supported-color-schemes" content="dark light">
<title>${esc(assunto)}</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:0;background:${C.bg};" bgcolor="${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg};">${esc(d.primeiraVez ? `Toque no botão, crie sua senha e entre. Liberado ${prazo}.` : `Liberado ${prazo}. Entre com o seu e-mail e senha.`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background:${C.bg};">
<tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">

  <tr><td style="padding:0 6px 22px 6px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      ${icone ? `<td valign="middle" width="52" style="width:52px;"><img src="${esc(icone)}" width="44" height="44" alt="" style="display:block;width:44px;height:44px;border-radius:12px;border:0;"></td>` : `<td valign="middle" width="52" style="width:52px;"><div style="width:44px;height:44px;line-height:44px;border-radius:12px;background:${C.accent};color:${C.ink};font-family:${FONTE};font-weight:800;font-size:15px;text-align:center;">SDM</div></td>`}
      <td valign="middle" style="font-family:${FONTE};">
        <div style="font-size:16px;font-weight:700;color:${C.text};">Sistema Dólar Mundial</div>
        <div style="font-size:13px;color:${C.muted};">com ${esc(amanda)}</div>
      </td>
    </tr></table>
  </td></tr>

  <tr><td bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:24px;padding:28px 22px;">
    <div style="font-family:${FONTE};font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${d.compra === "oculto" ? C.amber : C.accent};">${d.compra === "oculto" ? "País Oculto" : "Compra aprovada"}</div>
    <h1 style="margin:8px 0 12px 0;font-family:${FONTE};font-size:26px;line-height:1.2;font-weight:800;color:${C.text};">${esc(titulo)}</h1>
    <p style="margin:0 0 20px 0;font-family:${FONTE};font-size:16px;line-height:1.55;color:${C.muted};">${esc(intro)}</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0;">
      <tr><td bgcolor="${C.bg}" style="background:${C.bg};border:1px solid ${C.line};border-radius:16px;padding:14px 16px;font-family:${FONTE};">
        <div style="font-size:13px;color:${C.muted};">Seu e-mail de acesso</div>
        <div style="font-size:17px;font-weight:700;color:${C.text};word-break:break-all;">${esc(d.email)}</div>
        ${ate ? `<div style="margin-top:10px;font-size:13px;color:${C.muted};">Liberado até</div><div style="font-size:17px;font-weight:700;color:${C.accent};">${esc(ate)} <span style="font-weight:600;color:${C.muted};font-size:14px;">(${d.dias} dias)</span></div>` : ""}
      </td></tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td align="center" bgcolor="${C.accent}" style="background:${C.accent};border-radius:16px;">
        <a href="${esc(d.link)}" target="_blank" style="display:block;padding:17px 18px;font-family:${FONTE};font-size:17px;font-weight:800;color:${C.ink};text-decoration:none;border-radius:16px;">${esc(botao)}</a>
      </td>
    </tr></table>
    ${d.primeiraVez ? `<p style="margin:12px 0 0 0;font-family:${FONTE};font-size:13px;line-height:1.5;color:${C.muted};text-align:center;">Esse botão funciona uma vez e vale por ${d.horasLink} horas.</p>` : ""}

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px;border-top:1px solid ${C.line};">
      <tr><td style="padding:22px 0 6px 0;font-family:${FONTE};font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${C.muted};">Como entrar</td></tr>
      ${passos.map(linhaPasso).join("")}
    </table>
  </td></tr>

  <tr><td style="padding:20px 8px 0 8px;font-family:${FONTE};font-size:13px;line-height:1.6;color:${C.muted};">
    ${d.primeiraVez ? `O botão não abriu ou já venceu? Abra <a href="${esc(d.appUrl)}/app/a02" style="color:${C.accent};">${esc(d.appUrl.replace(/^https?:\/\//, ""))}/app/a02</a> e toque em <b style="color:${C.text};">Não recebi meu acesso</b>: um botão novo chega neste e-mail.` : `Esqueceu a senha? Abra <a href="${esc(d.appUrl)}/app/a02" style="color:${C.accent};">Não recebi meu acesso</a> e um botão pra entrar chega neste e-mail.`}
    <br><br>
    Se não foi você que comprou, ignore este e-mail.
  </td></tr>
  <tr><td style="padding:18px 8px 0 8px;font-family:${FONTE};font-size:12px;color:#8A829A;">SDM · Sistema Dólar Mundial</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  const texto = [
    titulo,
    "",
    intro,
    "",
    `Seu e-mail de acesso: ${d.email}`,
    ate ? `Liberado até: ${ate} (${d.dias} dias)` : "",
    "",
    `${botao}: ${d.link}`,
    d.primeiraVez ? `(funciona uma vez e vale por ${d.horasLink} horas)` : "",
    "",
    ...passos.map(([n, t, s]) => `${n}. ${t}: ${s}`),
    "",
    `O link venceu? Abra ${d.appUrl}/app/a02 e toque em "Não recebi meu acesso".`,
    "Se não foi você que comprou, ignore este e-mail.",
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");

  return { assunto, html, texto };
}
