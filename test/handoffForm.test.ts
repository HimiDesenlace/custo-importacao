import { describe, expect, it } from "vitest";
import { buildHandoffHash, createHandoff, parseHandoffHash, validateOperacaoParaCusto } from "kit-ui-portfolio";
import { formFromOperacao, toField } from "../src/lib/handoffForm.ts";
import { parseDecimal } from "../src/lib/parse.ts";

const op = { descricao: "Luminárias (exemplo)", mercadoria: 4250.5, frete: 780, seguro: 42.13, cotacao: 5.6934, despesasBRL: 1500, quantidade: 500, aliquotas: { ii: 16.2, ipi: 9.75, pis: 2.1, cofins: 9.65, icms: 18 } };

describe("dados recebidos do simulador", () => {
  it("vira o formulário com vírgula decimal e volta ao mesmo número", () => {
    const form = formFromOperacao(op);
    expect(form).toMatchObject({ merchandiseValue: "4250,5", exchangeRate: "5,6934", quantity: "500", ii: "16,2" });
    expect(parseDecimal(form.insurance)).toBe(42.13);
    expect(formFromOperacao({ ...op, quantidade: null }).quantity).toBe("");
    expect(toField(1 / 3)).toBe("0,3333");
  });

  it("só aceita o link certo: do simulador para o custo, com dados válidos", () => {
    const env = createHandoff("simulador-rota-importacao", "custo-importacao", "operacao", op);
    const r = parseHandoffHash(`#${buildHandoffHash(env)}`, { para: "custo-importacao", tipo: "operacao" }, validateOperacaoParaCusto);
    expect(r?.ok && r.envelope.dados).toEqual(op);
    const bad = createHandoff("simulador-rota-importacao", "custo-importacao", "operacao", { ...op, cotacao: -1 });
    expect(parseHandoffHash(`#${buildHandoffHash(bad)}`, { para: "custo-importacao", tipo: "operacao" }, validateOperacaoParaCusto)?.ok).toBe(false);
  });
});
