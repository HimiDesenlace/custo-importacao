import type { OperacaoParaCusto } from "kit-ui-portfolio";

export type CostFormKey =
  | "merchandiseValue" | "freight" | "insurance" | "exchangeRate" | "otherExpensesBRL" | "quantity"
  | "ii" | "ipi" | "pis" | "cofins" | "icms";
export type CostFormState = Record<CostFormKey, string>;

/** Número para o campo de texto, no formato brasileiro (vírgula decimal, sem milhar). */
export const toField = (n: number) => String(Math.round(n * 10000) / 10000).replace(".", ",");

/** Operação recebida do simulador → campos do formulário. */
export function formFromOperacao(op: OperacaoParaCusto): CostFormState {
  return {
    merchandiseValue: toField(op.mercadoria),
    freight: toField(op.frete),
    insurance: toField(op.seguro),
    exchangeRate: toField(op.cotacao),
    otherExpensesBRL: toField(op.despesasBRL),
    quantity: op.quantidade === null ? "" : String(op.quantidade),
    ii: toField(op.aliquotas.ii),
    ipi: toField(op.aliquotas.ipi),
    pis: toField(op.aliquotas.pis),
    cofins: toField(op.aliquotas.cofins),
    icms: toField(op.aliquotas.icms),
  };
}
