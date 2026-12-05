import type { ImportBreakdown } from "./importCost.ts";
import { formatBRL, formatPercent } from "./money.ts";

/** Resumo em texto puro, pronto para colar num e-mail ou mensagem. Sempre com o aviso didático. */
export function breakdownSummary(b: ImportBreakdown): string {
  const lines = [
    "Estimativa didática de custo de importação",
    `Valor aduaneiro: ${formatBRL(b.customsValue)}`,
    `II: ${formatBRL(b.ii)} · IPI: ${formatBRL(b.ipi)} · PIS: ${formatBRL(b.pis)} · COFINS: ${formatBRL(b.cofins)}`,
    `ICMS: ${formatBRL(b.icms)} (base ${formatBRL(b.icmsBase)})`,
    `Outras despesas: ${formatBRL(b.otherExpenses)}`,
    `Tributos: ${formatBRL(b.totalTaxes)} (${formatPercent(b.effectiveTaxRate)} do valor aduaneiro)`,
    `Custo total estimado: ${formatBRL(b.landedCost)}`,
  ];
  if (b.unitCost !== null) lines.push(`Custo por unidade: ${formatBRL(b.unitCost)}`);
  lines.push("", "Estimativa simplificada para estudo, não é cálculo oficial. Confirme com despachante aduaneiro ou contador.");
  return lines.join("\n");
}
