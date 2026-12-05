import { describe, expect, it } from "vitest";
import { ANNEX_LABEL, NCM_DATA, brDate, formatRate, normalize, searchNcm } from "../src/lib/ncm.ts";

describe("consulta de NCM (subconjunto estático da TEC)", () => {
  it("tem fonte, data e itens bem formados", () => {
    expect(NCM_DATA.atualizadoEm).toBe("2026-12-05");
    expect(NCM_DATA.fontes.every((f) => f.url.startsWith("https://"))).toBe(true);
    expect(NCM_DATA.itens.length).toBeGreaterThanOrEqual(30);
    const codes = new Set<string>();
    for (const i of NCM_DATA.itens) {
      expect(i.ncm).toMatch(/^\d{4}\.\d{2}\.\d{2}$/);
      expect(codes.has(i.ncm)).toBe(false);
      codes.add(i.ncm);
      expect(i.ii).toBeGreaterThanOrEqual(0);
      expect(i.ii).toBeLessThanOrEqual(35);
      for (const e of i.excecoes) expect(ANNEX_LABEL[e], e).toBeDefined();
    }
  });

  it("confere alíquotas conhecidas da planilha da Camex de 25/11/2026", () => {
    const by = (c: string) => NCM_DATA.itens.find((i) => i.ncm === c)!;
    expect(by("8517.13.00")).toMatchObject({ ii: 16, tec: 16, bitbk: "BIT" });
    expect(by("8518.30.00")).toMatchObject({ ii: 18, tec: 20 }); // tarifa brasileira diferente da TEC (Anexo II)
    expect(by("6109.10.00").ii).toBe(35);
  });

  it("busca por código com ou sem pontos", () => {
    expect(searchNcm("8517").map((i) => i.ncm)).toEqual(["8517.13.00"]);
    expect(searchNcm("8517.13.00")[0]?.nome).toMatch(/Celulares/);
    expect(searchNcm("8708").length).toBe(2);
  });

  it("busca por palavras sem ligar para acento e maiúscula", () => {
    expect(searchNcm("LAMPADAS led")[0]?.ncm).toBe("8539.52.00");
    expect(searchNcm("bicicleta").map((i) => i.ncm)).toEqual(["8712.00.10"]);
    expect(searchNcm("   ")).toEqual([]);
    expect(searchNcm("zzz inexistente")).toEqual([]);
    expect(searchNcm("de", undefined, 3)).toHaveLength(3);
  });

  it("formata", () => {
    expect(formatRate(16.2)).toBe("16,2%");
    expect(brDate("2026-11-25")).toBe("25/11/2026");
    expect(normalize("Ação")).toBe("acao");
  });
});
