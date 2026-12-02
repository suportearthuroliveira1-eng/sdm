import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/admin";
import { db, schema } from "@/lib/db";
import { AULAS_VISUAL_KEY, lerAulasVisual } from "@/lib/domain/aulas-visual";
import { montarExportacao } from "@/lib/domain/exportar-aulas";
import type { Gravacao } from "@/lib/domain/gravacao";
import { gerarZip, type ArquivoZip } from "@/lib/domain/zip";
import { audit } from "@/lib/server/audit";
import { getSetting } from "@/lib/server/settings";
import { baixarArquivo } from "@/lib/server/storage";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Admin → Aulas → Exportar tudo: ZIP com planilhas, JSON, capas e banners. Sai em streaming (uma imagem por vez). */
export async function GET() {
  const admin = await requireAdmin(["admin", "conteudo"]);
  const [trilhas, aulas, glossario, vRaw, gRaw] = await Promise.all([
    db().select().from(schema.modules).orderBy(asc(schema.modules.ordem), asc(schema.modules.id)),
    db().select().from(schema.lessons).orderBy(asc(schema.lessons.ordem), asc(schema.lessons.id)),
    db().select().from(schema.glossary).orderBy(asc(schema.glossary.termo)),
    getSetting<unknown>(AULAS_VISUAL_KEY, null),
    getSetting<Partial<Gravacao> | null>("gravacao_aulas", null),
  ]);
  const agora = new Date();
  const exp = montarExportacao({
    trilhas,
    aulas,
    glossario,
    visual: lerAulasVisual(vRaw),
    gravacao: { aulas: gRaw?.aulas ?? {}, parou: gRaw?.parou ?? null },
    geradoEm: agora.toISOString(),
  });
  await audit(admin.id, "aulas.exportar", { tipo: "aulas", id: "todas" }, exp.resumo);

  const enc = new TextEncoder();
  async function* arquivos(): AsyncGenerator<ArquivoZip> {
    for (const t of exp.textos) yield { nome: t.nome, dados: enc.encode(t.conteudo) };
    const faltou: string[] = [];
    for (const img of exp.imagens) {
      try {
        const blob = await baixarArquivo(img.path);
        yield { nome: img.destino, dados: new Uint8Array(await blob.arrayBuffer()) };
      } catch {
        faltou.push(img.destino);
      }
    }
    if (faltou.length) yield { nome: "IMAGENS-QUE-FALTARAM.txt", dados: enc.encode(`Não consegui baixar estas imagens do armazenamento:\r\n${faltou.join("\r\n")}\r\n`) };
  }

  const it = gerarZip(arquivos());
  const corpo = new ReadableStream<Uint8Array>({
    async pull(c) {
      const { value, done } = await it.next();
      if (done) c.close();
      else c.enqueue(value);
    },
    async cancel() {
      await it.return(undefined);
    },
  });
  return new Response(corpo, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="sdm-aulas-${agora.toISOString().slice(0, 10)}.zip"`,
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
