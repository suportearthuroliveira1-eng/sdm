/**
 * ZIP mínimo, sem compressão (método "store"), pra exportar aulas e capas.
 * Imagem já vem comprimida e os textos são pequenos, então não vale uma dependência.
 * Gera os pedaços em ordem: dá pra mandar em streaming, um arquivo por vez.
 */
export type ArquivoZip = { nome: string; dados: Uint8Array };

const TABELA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(dados: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < dados.length; i++) c = TABELA[(c ^ dados[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Nome seguro dentro do ZIP: sem barra no começo, sem "..", sem caractere que o Windows recusa. */
export function nomeSeguro(nome: string): string {
  return nome
    .split("/")
    .map((p) => p.replace(/[\\:*?"<>|\u0000-\u001f]/g, "-").trim())
    .filter((p) => p && p !== "." && p !== "..")
    .join("/");
}

const enc = new TextEncoder();
// 2026-01-01 00:00 no formato de data do DOS (o ZIP exige uma; o valor não importa aqui).
const HORA_DOS = 0;
const DATA_DOS = ((2026 - 1980) << 9) | (1 << 5) | 1;

function cabecalho(assinatura: number, tamanho: number) {
  const b = new Uint8Array(tamanho);
  const v = new DataView(b.buffer);
  v.setUint32(0, assinatura, true);
  return { b, v };
}

/** Gera o ZIP pedaço a pedaço. Limites do formato simples: 65.535 arquivos e 4 GB no total. */
export async function* gerarZip(arquivos: AsyncIterable<ArquivoZip> | Iterable<ArquivoZip>): AsyncGenerator<Uint8Array> {
  const central: Uint8Array[] = [];
  const vistos = new Set<string>();
  let offset = 0;
  for await (const arq of arquivos) {
    const nomeTxt = nomeSeguro(arq.nome);
    if (!nomeTxt || vistos.has(nomeTxt)) continue;
    vistos.add(nomeTxt);
    const nome = enc.encode(nomeTxt);
    const crc = crc32(arq.dados);
    const tam = arq.dados.length;

    const local = cabecalho(0x04034b50, 30 + nome.length);
    local.v.setUint16(4, 20, true); // versão mínima
    local.v.setUint16(6, 0x0800, true); // nome em UTF-8
    local.v.setUint16(8, 0, true); // sem compressão
    local.v.setUint16(10, HORA_DOS, true);
    local.v.setUint16(12, DATA_DOS, true);
    local.v.setUint32(14, crc, true);
    local.v.setUint32(18, tam, true);
    local.v.setUint32(22, tam, true);
    local.v.setUint16(26, nome.length, true);
    local.b.set(nome, 30);

    const c = cabecalho(0x02014b50, 46 + nome.length);
    c.v.setUint16(4, 20, true);
    c.v.setUint16(6, 20, true);
    c.v.setUint16(8, 0x0800, true);
    c.v.setUint16(10, 0, true);
    c.v.setUint16(12, HORA_DOS, true);
    c.v.setUint16(14, DATA_DOS, true);
    c.v.setUint32(16, crc, true);
    c.v.setUint32(20, tam, true);
    c.v.setUint32(24, tam, true);
    c.v.setUint16(28, nome.length, true);
    c.v.setUint32(42, offset, true);
    c.b.set(nome, 46);
    central.push(c.b);

    yield local.b;
    yield arq.dados;
    offset += local.b.length + tam;
  }
  const tamCentral = central.reduce((s, b) => s + b.length, 0);
  for (const b of central) yield b;
  const fim = cabecalho(0x06054b50, 22);
  fim.v.setUint16(8, central.length, true);
  fim.v.setUint16(10, central.length, true);
  fim.v.setUint32(12, tamCentral, true);
  fim.v.setUint32(16, offset, true);
  yield fim.b;
}

/** ZIP inteiro na memória (testes e arquivos pequenos). */
export async function criarZip(arquivos: Iterable<ArquivoZip>): Promise<Uint8Array> {
  const partes: Uint8Array[] = [];
  for await (const p of gerarZip(arquivos)) partes.push(p);
  const out = new Uint8Array(partes.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of partes) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}
