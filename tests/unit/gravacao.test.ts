import { describe, expect, it } from "vitest";
import { AULAS_V7, aplicarMarca, fase } from "@/lib/domain/gravacao";

describe("gravação das aulas v7", () => {
  it("tem as 130 aulas com chave única e módulo conhecido", () => {
    expect(AULAS_V7.aulas).toHaveLength(130);
    expect(new Set(AULAS_V7.aulas.map((a) => a.k)).size).toBe(130);
    const mods = new Set(AULAS_V7.mods.map((m) => m.id));
    for (const a of AULAS_V7.aulas) expect(mods.has(a.mod)).toBe(true);
  });
  it("marcar no ar marca as anteriores; desmarcar gravada limpa as seguintes", () => {
    expect(fase(aplicarMarca({}, "noar", true))).toBe(3);
    expect(aplicarMarca({ gravada: true, editada: true, noar: true }, "gravada", false)).toMatchObject({ gravada: false, editada: false, noar: false });
    expect(aplicarMarca({}, "editada", true)).toMatchObject({ gravada: true, editada: true });
  });
});
