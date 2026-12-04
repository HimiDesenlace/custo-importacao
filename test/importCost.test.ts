import { describe, expect, it } from "vitest";
import {
  calculateImportCost,
  InvalidImportInputError,
  validateInput,
  type ImportInput,
} from "../src/lib/importCost.ts";

/** Cenário fictício usado em vários testes (alíquotas inventadas, só para exercitar a conta). */
function scenario(overrides: Partial<ImportInput> = {}): ImportInput {
  return {
    merchandiseValue: 1000,
    freight: 100,
    insurance: 10,
    exchangeRate: 5,
    otherExpensesBRL: 200,
    rates: { ii: 10, ipi: 5, pis: 2, cofins: 9, icms: 18 },
    ...overrides,
  };
}

describe("calculateImportCost", () => {
  it("reproduz um exemplo calculado à mão, passo a passo", () => {
    const r = calculateImportCost({ ...scenario(), quantity: 100 });
    // VA = (1000 + 100 + 10) × 5 = 5.550,00
    expect(r.customsValue).toBe(555000);
    expect(r.merchandise).toBe(500000);
    expect(r.freight).toBe(50000);
    expect(r.insurance).toBe(5000);
    // II = 10% de 5.550,00
    expect(r.ii).toBe(55500);
    // IPI = 5% de (5.550,00 + 555,00) = 305,25
    expect(r.ipi).toBe(30525);
    // PIS 2% e COFINS 9% sobre o VA
    expect(r.pis).toBe(11100);
    expect(r.cofins).toBe(49950);
    // base ICMS = 7.220,75 ÷ 0,82 = 8.805,79 ; ICMS = 18% = 1.585,04
    expect(r.icmsBase).toBe(880579);
    expect(r.icms).toBe(158504);
    expect(r.totalTaxes).toBe(305579);
    expect(r.landedCost).toBe(880579);
    expect(r.unitCost).toBe(8806); // 8.805,79 ÷ 100 = 88,0579 -> 88,06
    expect(r.effectiveTaxRate).toBe(55.06);
  });

  it("custo total = soma das partes (invariante)", () => {
    const r = calculateImportCost(scenario());
    expect(r.landedCost).toBe(r.customsValue + r.ii + r.ipi + r.pis + r.cofins + r.icms + r.otherExpenses);
    expect(r.totalTaxes).toBe(r.ii + r.ipi + r.pis + r.cofins + r.icms);
  });

  it("com ICMS 'por dentro', o custo total coincide com a base do ICMS (salvo arredondamento)", () => {
    const r = calculateImportCost(scenario({ rates: { ii: 14, ipi: 10, pis: 2.1, cofins: 9.65, icms: 17 } }));
    expect(Math.abs(r.landedCost - r.icmsBase)).toBeLessThanOrEqual(1);
  });

  it("tudo zero resulta em tudo zero, sem divisão por zero", () => {
    const r = calculateImportCost({
      merchandiseValue: 0,
      freight: 0,
      insurance: 0,
      exchangeRate: 1,
      otherExpensesBRL: 0,
      rates: { ii: 0, ipi: 0, pis: 0, cofins: 0, icms: 0 },
      quantity: 1,
    });
    expect(r.landedCost).toBe(0);
    expect(r.totalTaxes).toBe(0);
    expect(r.effectiveTaxRate).toBe(0);
    expect(r.unitCost).toBe(0);
  });

  it("valor zero com alíquotas positivas não gera tributo (efetiva = 0)", () => {
    const r = calculateImportCost(scenario({ merchandiseValue: 0, freight: 0, insurance: 0, otherExpensesBRL: 0 }));
    expect(r.totalTaxes).toBe(0);
    expect(r.effectiveTaxRate).toBe(0);
  });

  it("alíquotas zeradas: custo total = valor aduaneiro + outras despesas", () => {
    const r = calculateImportCost(scenario({ rates: { ii: 0, ipi: 0, pis: 0, cofins: 0, icms: 0 } }));
    expect(r.totalTaxes).toBe(0);
    expect(r.icmsBase).toBe(r.customsValue + r.otherExpenses);
    expect(r.landedCost).toBe(555000 + 20000);
  });

  it("outras despesas entram só na base do ICMS, não na do II", () => {
    const sem = calculateImportCost(scenario({ otherExpensesBRL: 0 }));
    const com = calculateImportCost(scenario({ otherExpensesBRL: 1000 }));
    expect(com.ii).toBe(sem.ii);
    expect(com.pis).toBe(sem.pis);
    expect(com.icms).toBeGreaterThan(sem.icms);
  });

  it("cotação 1 permite digitar os valores direto em reais", () => {
    const r = calculateImportCost(scenario({ merchandiseValue: 5000, freight: 500, insurance: 50, exchangeRate: 1 }));
    expect(r.customsValue).toBe(555000);
  });

  it("arredonda cada etapa ao centavo (cotação quebrada)", () => {
    const r = calculateImportCost({
      merchandiseValue: 33.33,
      freight: 0,
      insurance: 0,
      exchangeRate: 5.4321,
      otherExpensesBRL: 0,
      rates: { ii: 0, ipi: 0, pis: 0, cofins: 0, icms: 0 },
    });
    // 33,33 × 5,4321 = 181,051893 -> 181,05
    expect(r.customsValue).toBe(18105);
    expect(Number.isInteger(r.icmsBase)).toBe(true);
  });

  it("sem quantidade, custo unitário é null", () => {
    expect(calculateImportCost(scenario()).unitCost).toBeNull();
  });

  it("lança erro tipado com a lista de problemas quando a entrada é inválida", () => {
    expect(() => calculateImportCost(scenario({ freight: -1 }))).toThrow(InvalidImportInputError);
    try {
      calculateImportCost(scenario({ freight: -1 }));
    } catch (err) {
      expect((err as InvalidImportInputError).errors.freight).toMatch(/negativo/);
    }
  });
});

describe("validateInput", () => {
  it("aceita um cenário válido", () => {
    expect(validateInput(scenario())).toEqual({});
  });

  it("rejeita valores negativos e não numéricos", () => {
    const errors = validateInput(scenario({ merchandiseValue: -10, insurance: Number.NaN }));
    expect(errors.merchandiseValue).toBeDefined();
    expect(errors.insurance).toBeDefined();
  });

  it("rejeita cotação zero ou negativa", () => {
    expect(validateInput(scenario({ exchangeRate: 0 })).exchangeRate).toBeDefined();
    expect(validateInput(scenario({ exchangeRate: -5 })).exchangeRate).toBeDefined();
  });

  it("rejeita alíquotas fora de 0–100% e ICMS igual a 100%", () => {
    const base = scenario().rates;
    expect(validateInput(scenario({ rates: { ...base, ii: -1 } })).ii).toBeDefined();
    expect(validateInput(scenario({ rates: { ...base, ipi: 101 } })).ipi).toBeDefined();
    expect(validateInput(scenario({ rates: { ...base, icms: 100 } })).icms).toMatch(/menor que 100/);
    expect(validateInput(scenario({ rates: { ...base, icms: 99.99 } })).icms).toBeUndefined();
  });

  it("aceita os limites 0% e 100% em II/IPI/PIS/COFINS", () => {
    expect(validateInput(scenario({ rates: { ii: 0, ipi: 100, pis: 0, cofins: 100, icms: 0 } }))).toEqual({});
  });

  it("valida quantidade inteira e positiva", () => {
    expect(validateInput(scenario({ quantity: 0 })).quantity).toBeDefined();
    expect(validateInput(scenario({ quantity: 2.5 })).quantity).toBeDefined();
    expect(validateInput(scenario({ quantity: 10 })).quantity).toBeUndefined();
  });
});
