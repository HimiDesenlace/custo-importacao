import { applyRate, roundHalfUp, toCents } from "./money.ts";

/**
 * ESTIMATIVA DIDÁTICA. Este módulo NÃO substitui o cálculo oficial feito no Siscomex,
 * por despachante aduaneiro ou contador. Alíquotas mudam por NCM, regime tributário,
 * acordos comerciais, ex-tarifários e legislação estadual (ICMS). Por isso nenhuma
 * alíquota é fixada aqui: quem usa informa todas.
 */
export interface ImportInput {
  /** Valor da mercadoria na moeda estrangeira (ex.: valor FOB em USD). */
  merchandiseValue: number;
  /** Frete internacional na moeda estrangeira. */
  freight: number;
  /** Seguro internacional na moeda estrangeira. */
  insurance: number;
  /** Cotação: quantos reais vale 1 unidade da moeda estrangeira. Use 1 se já digitou em reais. */
  exchangeRate: number;
  /** Outras despesas aduaneiras já em REAIS (ex.: taxas), que entram na base do ICMS. */
  otherExpensesBRL: number;
  /** Alíquotas em percentual (ex.: 18 para 18%). */
  rates: TaxRates;
  /** Quantidade de unidades, para calcular o custo unitário (opcional). */
  quantity?: number;
}

export interface TaxRates {
  ii: number;
  ipi: number;
  pis: number;
  cofins: number;
  icms: number;
}

/** Todos os valores do resultado estão em CENTAVOS de real. */
export interface ImportBreakdown {
  merchandise: number;
  freight: number;
  insurance: number;
  /** Valor aduaneiro = mercadoria + frete + seguro (em reais). */
  customsValue: number;
  ii: number;
  ipi: number;
  pis: number;
  cofins: number;
  otherExpenses: number;
  /** Base de cálculo do ICMS ("por dentro"). */
  icmsBase: number;
  icms: number;
  /** Soma de todos os tributos (II + IPI + PIS + COFINS + ICMS). */
  totalTaxes: number;
  /** Custo total estimado = valor aduaneiro + tributos + outras despesas. */
  landedCost: number;
  /** Custo por unidade, quando a quantidade é informada. */
  unitCost: number | null;
  /** Tributos / valor aduaneiro, em percentual (0 quando o valor aduaneiro é zero). */
  effectiveTaxRate: number;
}

export type ValidationErrors = Partial<Record<string, string>>;

const RATE_KEYS: (keyof TaxRates)[] = ["ii", "ipi", "pis", "cofins", "icms"];

function isValidNumber(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

/** Valida a entrada e devolve um objeto de erros (vazio quando está tudo certo). */
export function validateInput(input: ImportInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const money: [keyof ImportInput, string][] = [
    ["merchandiseValue", "Valor da mercadoria"],
    ["freight", "Frete"],
    ["insurance", "Seguro"],
    ["otherExpensesBRL", "Outras despesas"],
  ];
  for (const [key, label] of money) {
    const value = input[key];
    if (!isValidNumber(value)) errors[key] = `${label}: informe um número`;
    else if (value < 0) errors[key] = `${label} não pode ser negativo`;
  }

  if (!isValidNumber(input.exchangeRate)) errors.exchangeRate = "Cotação: informe um número";
  else if (input.exchangeRate <= 0) errors.exchangeRate = "A cotação precisa ser maior que zero";

  for (const key of RATE_KEYS) {
    const rate = input.rates[key];
    if (!isValidNumber(rate)) errors[key] = "Informe a alíquota";
    else if (rate < 0 || rate > 100) errors[key] = "Alíquota entre 0% e 100%";
  }
  // ICMS "por dentro" divide por (1 - alíquota): 100% tornaria a conta impossível.
  if (isValidNumber(input.rates.icms) && input.rates.icms >= 100) {
    errors.icms = "ICMS precisa ser menor que 100%";
  }

  if (input.quantity !== undefined) {
    if (!isValidNumber(input.quantity) || !Number.isInteger(input.quantity) || input.quantity < 1) {
      errors.quantity = "Quantidade deve ser um inteiro maior que zero";
    }
  }
  return errors;
}

export class InvalidImportInputError extends Error {
  constructor(public readonly errors: ValidationErrors) {
    super(`Entrada inválida: ${Object.values(errors).join("; ")}`);
  }
}

/**
 * Calcula a composição estimada do custo de importação.
 *
 * Fórmula simplificada (didática):
 *   valor aduaneiro (VA) = (mercadoria + frete + seguro) × cotação
 *   II      = VA × alíquota II
 *   IPI     = (VA + II) × alíquota IPI
 *   PIS     = VA × alíquota PIS
 *   COFINS  = VA × alíquota COFINS
 *   base ICMS = (VA + II + IPI + PIS + COFINS + outras despesas) ÷ (1 − alíquota ICMS)
 *   ICMS    = base ICMS × alíquota ICMS
 *   custo total = VA + II + IPI + PIS + COFINS + ICMS + outras despesas
 *
 * Cada tributo é arredondado ao centavo antes de entrar nas bases seguintes.
 */
export function calculateImportCost(input: ImportInput): ImportBreakdown {
  const errors = validateInput(input);
  if (Object.keys(errors).length > 0) throw new InvalidImportInputError(errors);

  const { rates } = input;
  const merchandise = toCents(input.merchandiseValue * input.exchangeRate);
  const freight = toCents(input.freight * input.exchangeRate);
  const insurance = toCents(input.insurance * input.exchangeRate);
  const customsValue = merchandise + freight + insurance;

  const ii = applyRate(customsValue, rates.ii);
  const ipi = applyRate(customsValue + ii, rates.ipi);
  const pis = applyRate(customsValue, rates.pis);
  const cofins = applyRate(customsValue, rates.cofins);
  const otherExpenses = toCents(input.otherExpensesBRL);

  const beforeIcms = customsValue + ii + ipi + pis + cofins + otherExpenses;
  const icmsBase = roundHalfUp(beforeIcms / (1 - rates.icms / 100));
  const icms = applyRate(icmsBase, rates.icms);

  const totalTaxes = ii + ipi + pis + cofins + icms;
  const landedCost = customsValue + totalTaxes + otherExpenses;
  const unitCost = input.quantity ? roundHalfUp(landedCost / input.quantity) : null;
  const effectiveTaxRate =
    customsValue === 0 ? 0 : Math.round((totalTaxes / customsValue) * 10000) / 100;

  return {
    merchandise,
    freight,
    insurance,
    customsValue,
    ii,
    ipi,
    pis,
    cofins,
    otherExpenses,
    icmsBase,
    icms,
    totalTaxes,
    landedCost,
    unitCost,
    effectiveTaxRate,
  };
}
