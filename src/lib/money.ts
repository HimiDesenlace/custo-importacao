/**
 * Utilitários de dinheiro. Os cálculos são feitos em CENTAVOS inteiros para evitar
 * os erros clássicos de ponto flutuante (ex.: 0.1 + 0.2 !== 0.3).
 */

/** Converte reais (número) para centavos inteiros, arredondando meio centavo para cima. */
export function toCents(reais: number): number {
  return roundHalfUp(reais * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

/**
 * Arredonda para o inteiro mais próximo; empates (x.5) vão para longe do zero.
 * Faz uma correção mínima para valores como 1.005 * 100 = 100.49999999999999.
 */
export function roundHalfUp(value: number): number {
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  return sign * Math.round(abs + 1e-9);
}

/** Aplica uma alíquota percentual (ex.: 18 para 18%) sobre um valor em centavos. */
export function applyRate(baseCents: number, ratePercent: number): number {
  return roundHalfUp((baseCents * ratePercent) / 100);
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Formata centavos como moeda brasileira, ex.: 123456 -> "R$ 1.234,56". */
export function formatBRL(cents: number): string {
  // Intl usa espaço não separável entre "R$" e o número; normalizamos para espaço comum.
  return brl.format(fromCents(cents)).replace(/\u00a0/g, " ");
}

/** Formata um percentual com até 2 casas, ex.: 37.5 -> "37,5%". */
export function formatPercent(value: number): string {
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
}
