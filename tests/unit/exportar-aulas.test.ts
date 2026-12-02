import { describe, expect, it } from "vitest";
import { csv, montarExportacao, type DadosExport } from "@/lib/domain/exportar-aulas";
import { crc32, criarZip, nomeSeguro } from "@/lib/domain/zip";

const base: DadosExport = {
  trilhas: [
    { id: "M1", nome: "O mundo digital", parte: "Tronco comum", objetivo: null, regraLiberacao: "compra", materiais: [{ titulo: "Mapa" }], ordem: 1 },
    { id: "M0", nome: "Boas-vindas", parte: "Tronco comum", objetivo: "Chegar", regraLiberacao: "compra", materiais: [], ordem: 0 },
  ].sort((a, b) => a.ordem - b.ordem) as DadosExport["trilhas"],
  aulas: [
    { id: "1.1", moduleId: "M1", titulo: "O que é; afiliada", tipo: null, minutos: 5, objetivo: null, roteiro: [], agoraFacaTexto: null, agoraFacaAlvo: null, videoUrl: null, materiais: [], requerEntitlements: [], ordem: 0, publicada: true, regravar: false },
    { id: "0.2", moduleId: "M0", titulo: "Minha história", tipo: "Conexão", minutos: 6, objetivo: null, roteiro: [], agoraFacaTexto: null, agoraFacaAlvo: null, videoUrl: "https://youtu.be/abcdefghijk", materiais: [], requerEntitlements: ["up1", "d1"], ordem: 1, publicada: true, regravar: false },
    { id: "0.1", moduleId: "M0", titulo: "Bem-vinda", tipo: "Conexão", minutos: 4, objetivo: null, roteiro: [], agoraFacaTexto: "Instalar o app", agoraFacaAlvo: "A03", videoUrl: null, materiais: [], requerEntitlements: [], ordem: 0, publicada: true, regravar: false },
  ],
  visual: {
    modulos: { M0: { capa: "/api/publico/modulos/1-aa.jpg", banner: "https://exemplo.com/b.png" } },
    aulas: { "0.1": { capa: "/api/publico/aulas/2-bb.webp" }, "0.2": { capa: "/api/publico/aulas/../segredo.png" } },
  },
  glossario: [{ termo: "Afiliada", definicao: "Quem divulga", oficial: true, aula: "1.1" }],
  gravacao: { aulas: { "0-1": { gravada: true } }, parou: null },
  geradoEm: "2026-12-02T00:00:00.000Z",
};

describe("exportar aulas", () => {
  it("csv: separador ;, aspas, BOM e nada de fórmula", () => {
    expect(csv([["a;b", 'di"z', "=1+1", true, null, -3]])).toBe('﻿"a;b";"di""z";\'=1+1;sim;;-3\r\n');
  });

  it("ordena pelas trilhas e depois pela ordem da aula", () => {
    const e = montarExportacao(base);
    const linhas = e.textos.find((t) => t.nome === "aulas.csv")!.conteudo.split("\r\n");
    expect(linhas.slice(1, 4).map((l) => l.split(";")[4])).toEqual(["0.1", "0.2", "1.1"]);
    expect(linhas[3]).toContain('"O que é; afiliada"');
    expect(e.resumo).toEqual({ trilhas: 2, aulas: 3, comVideo: 1, imagens: 2 });
  });

  it("imagem enviada vira arquivo do ZIP; link de fora fica como link; caminho estranho é ignorado", () => {
    const e = montarExportacao(base);
    expect(e.imagens).toEqual([
      { path: "publico/modulos/1-aa.jpg", destino: "imagens/trilhas/M0-capa.jpg" },
      { path: "publico/aulas/2-bb.webp", destino: "imagens/aulas/0.1-capa.webp" },
    ]);
    const trilhas = e.textos.find((t) => t.nome === "trilhas.csv")!.conteudo;
    expect(trilhas).toContain("imagens/trilhas/M0-capa.jpg;https://exemplo.com/b.png");
  });

  it("videos.csv só tem aula com link; gravação traz as aulas da v7", () => {
    const e = montarExportacao(base);
    expect(e.textos.find((t) => t.nome === "videos.csv")!.conteudo.trim().split("\r\n")).toHaveLength(2);
    const grav = e.textos.find((t) => t.nome === "gravacao-aulas-v7.csv")!.conteudo.trim().split("\r\n");
    expect(grav.length).toBeGreaterThan(100);
    expect(JSON.parse(e.textos.find((t) => t.nome === "conteudo.json")!.conteudo).trilhas[0].aulas).toHaveLength(2);
  });
});

describe("zip", () => {
  it("crc32 confere com o valor padrão", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("nome seguro", () => {
    expect(nomeSeguro("/a/../b/c:d.txt")).toBe("a/b/c-d.txt");
  });

  it("monta um ZIP válido, sem nome repetido", async () => {
    const d = new TextEncoder().encode("olá");
    const z = await criarZip([{ nome: "a.txt", dados: d }, { nome: "pasta/b.txt", dados: d }, { nome: "a.txt", dados: d }]);
    const v = new DataView(z.buffer);
    expect(v.getUint32(0, true)).toBe(0x04034b50);
    const fim = z.length - 22;
    expect(v.getUint32(fim, true)).toBe(0x06054b50);
    expect(v.getUint16(fim + 10, true)).toBe(2);
    expect(v.getUint32(v.getUint32(fim + 16, true), true)).toBe(0x02014b50);
  });
});
