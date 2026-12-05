import { describe, expect, it } from "vitest";
import { calculateImportCost } from "../src/lib/importCost.ts";
import { breakdownSummary } from "../src/lib/summary.ts";

const base = { merchandiseValue: 1000, freight: 100, insurance: 10, exchangeRate: 5, otherExpensesBRL: 200, rates: { ii: 10, ipi: 5, pis: 2, cofins: 9, icms: 18 } };

describe("breakdownSummary", () => {
  it("traz o custo total e o aviso didático", () => {
    const text = breakdownSummary(calculateImportCost(base));
    expect(text).toMatch(/Custo total estimado: R\$/);
    expect(text).toMatch(/não é cálculo oficial/);
    expect(text).not.toMatch(/por unidade/);
  });

  it("inclui o custo unitário quando há quantidade", () => {
    expect(breakdownSummary(calculateImportCost({ ...base, quantity: 100 }))).toMatch(/Custo por unidade: R\$/);
  });
});
