import { describe, expect, it } from "vitest";
import { parseDecimal } from "../src/lib/parse.ts";

describe("parseDecimal", () => {
  it("aceita vírgula como separador decimal e ponto como milhar", () => {
    expect(parseDecimal("1.234,56")).toBe(1234.56);
    expect(parseDecimal("1234,5")).toBe(1234.5);
    expect(parseDecimal(" 18 ")).toBe(18);
  });

  it("aceita ponto como separador decimal quando não há vírgula", () => {
    expect(parseDecimal("5.4321")).toBe(5.4321);
  });

  it("trata vazio conforme o padrão informado", () => {
    expect(parseDecimal("")).toBeNaN();
    expect(parseDecimal("  ", 0)).toBe(0);
  });

  it("rejeita texto que não é número", () => {
    expect(parseDecimal("abc")).toBeNaN();
    expect(parseDecimal("12,3,4")).toBeNaN();
    expect(parseDecimal("1e5")).toBeNaN();
  });

  it("mantém o sinal negativo para a validação acusar", () => {
    expect(parseDecimal("-10")).toBe(-10);
  });
});
