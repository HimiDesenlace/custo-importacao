import { describe, expect, it } from "vitest";
import { applyRate, formatBRL, formatPercent, roundHalfUp, toCents } from "../src/lib/money.ts";

describe("money", () => {
  it("converte reais para centavos sem erro de ponto flutuante", () => {
    expect(toCents(0.1 + 0.2)).toBe(30);
    expect(toCents(19.99)).toBe(1999);
    expect(toCents(0)).toBe(0);
  });

  it("arredonda meio centavo para cima (casos que quebram Math.round ingênuo)", () => {
    expect(toCents(1.005)).toBe(101);
    expect(toCents(2.675)).toBe(268);
    expect(toCents(1.004)).toBe(100);
  });

  it("roundHalfUp trata empates e negativos simetricamente", () => {
    expect(roundHalfUp(0.5)).toBe(1);
    expect(roundHalfUp(1.5)).toBe(2);
    expect(roundHalfUp(2.4999)).toBe(2);
    expect(roundHalfUp(-1.5)).toBe(-2);
  });

  it("aplica alíquotas percentuais em centavos", () => {
    expect(applyRate(10000, 18)).toBe(1800);
    expect(applyRate(1, 50)).toBe(1); // 0,5 centavo -> 1
    expect(applyRate(3, 50)).toBe(2); // 1,5 centavo -> 2
    expect(applyRate(12345, 0)).toBe(0);
    expect(applyRate(0, 35)).toBe(0);
    expect(applyRate(999, 100)).toBe(999);
  });

  it("formata moeda e percentual no padrão brasileiro", () => {
    expect(formatBRL(123456)).toBe("R$ 1.234,56");
    expect(formatBRL(0)).toBe("R$ 0,00");
    expect(formatPercent(37.5)).toBe("37,5%");
    expect(formatPercent(55.06)).toBe("55,06%");
  });
});
