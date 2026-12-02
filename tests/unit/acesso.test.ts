import { describe, expect, it } from "vitest";
import { abertaAposTeste, fimDoTeste, novoPrazo, situacaoAcesso, teveProduto } from "@/lib/domain/acesso";
import { emailAcesso } from "@/lib/email/acesso";

const agora = new Date("2026-12-02T15:00:00Z");

describe("acesso de teste (7 dias)", () => {
  it("fim = agora + dias", () => {
    expect(fimDoTeste(agora, 7).toISOString()).toBe("2026-12-09T15:00:00.000Z");
  });
  it("compra nunca encurta: sem prazo continua sem prazo; prazo maior fica", () => {
    const novo = fimDoTeste(agora, 7);
    expect(novoPrazo(undefined, novo, agora)).toEqual(novo);
    expect(novoPrazo({ status: "active", fimEm: null }, novo, agora)).toBeNull();
    const longe = new Date("2027-01-01T00:00:00Z");
    expect(novoPrazo({ status: "active", fimEm: longe }, novo, agora)).toEqual(longe);
    expect(novoPrazo({ status: "active", fimEm: new Date("2026-12-03T00:00:00Z") }, novo, agora)).toEqual(novo);
    expect(novoPrazo({ status: "refunded", fimEm: null }, novo, agora)).toEqual(novo);
  });
  it("situação: ativo, vencido e dias que faltam", () => {
    const ent = (fimEm: Date | null) => [{ produto: "sdm" as const, status: "active" as const, fimEm }];
    expect(situacaoAcesso(ent(null), agora)).toMatchObject({ ativo: true, vencido: false, ate: null });
    expect(situacaoAcesso(ent(fimDoTeste(agora, 7)), agora)).toMatchObject({ ativo: true, vencido: false, diasRestantes: 7 });
    expect(situacaoAcesso(ent(new Date("2026-12-01T00:00:00Z")), agora)).toMatchObject({ ativo: false, vencido: true });
    expect(situacaoAcesso([{ produto: "sdm", status: "refunded", fimEm: null }], agora)).toMatchObject({ ativo: false, vencido: false });
  });
  it("teve o produto: vencido conta, reembolso não", () => {
    expect(teveProduto([{ produto: "sdm", status: "active", fimEm: new Date(0) }], "sdm")).toBe(true);
    expect(teveProduto([{ produto: "sdm", status: "refunded" }], "sdm")).toBe(false);
  });
  it("depois do teste ficam abertas só aulas, glossário, perfil e senha", () => {
    for (const p of ["/app/l01", "/app/l02/1.2", "/app/l04", "/app/u01", "/app/senha", "/app/fim-teste"]) expect(abertaAposTeste(p)).toBe(true);
    for (const p of ["/app", "/app/v01", "/app/q01", "/app/oculto", "/app/l0", "/app/l01x", null]) expect(abertaAposTeste(p)).toBe(false);
  });
});

describe("e-mail de acesso", () => {
  const base = { nome: "Maria <Silva>", email: "maria@ex.com", link: "https://sdm-app.vercel.app/acesso/abc", primeiraVez: true, compra: "sdm" as const, ate: fimDoTeste(agora, 7), dias: 7, horasLink: 72, appUrl: "https://sdm-app.vercel.app", icone: "/icons/icon-192.png" };
  it("primeira vez: botão de criar senha, e-mail, prazo e link", () => {
    const m = emailAcesso(base);
    expect(m.assunto).toBe("Seu acesso ao SDM chegou");
    expect(m.html).toContain("Criar minha senha e entrar");
    expect(m.html).toContain("maria@ex.com");
    expect(m.html).toContain("09/12");
    expect(m.html).toContain('href="https://sdm-app.vercel.app/acesso/abc"');
    expect(m.html).toContain('src="https://sdm-app.vercel.app/icons/icon-192.png"');
    expect(m.texto).toContain("https://sdm-app.vercel.app/acesso/abc");
  });
  it("escapa o nome (sem HTML de quem comprou)", () => {
    const m = emailAcesso({ ...base, nome: "<b>x</b> Maria" });
    expect(m.html).not.toContain("<b>x</b>");
  });
  it("País Oculto e quem já usa o app", () => {
    const m = emailAcesso({ ...base, compra: "oculto", primeiraVez: false });
    expect(m.assunto).toBe("País Oculto liberado no seu app");
    expect(m.html).toContain("Abrir o País Oculto");
    expect(m.html).not.toContain("funciona uma vez");
  });
});
