import type { ImportBreakdown } from "../lib/importCost.ts";
import { formatBRL, formatPercent } from "../lib/money.ts";

const SEGMENTS = [
  { key: "customsValue", label: "Valor aduaneiro", color: "#0f766e" },
  { key: "ii", label: "II", color: "#f59e0b" },
  { key: "ipi", label: "IPI", color: "#ef4444" },
  { key: "pis", label: "PIS", color: "#8b5cf6" },
  { key: "cofins", label: "COFINS", color: "#3b82f6" },
  { key: "icms", label: "ICMS", color: "#ec4899" },
  { key: "otherExpenses", label: "Outras despesas", color: "#94a3b8" },
] as const;

export function Breakdown({ result }: { result: ImportBreakdown }) {
  const total = result.landedCost || 1;
  return (
    <div className="breakdown">
      <div className="headline">
        <span>Custo total estimado</span>
        <strong>{formatBRL(result.landedCost)}</strong>
      </div>
      <div className="kpis">
        <div>
          <span>Tributos</span>
          <b>{formatBRL(result.totalTaxes)}</b>
        </div>
        <div>
          <span>Carga sobre o valor aduaneiro</span>
          <b>{formatPercent(result.effectiveTaxRate)}</b>
        </div>
        <div>
          <span>Custo por unidade</span>
          <b>{result.unitCost === null ? "—" : formatBRL(result.unitCost)}</b>
        </div>
      </div>

      <div className="bar" role="img" aria-label="Composição do custo total">
        {SEGMENTS.map((s) =>
          result[s.key] > 0 ? (
            <span
              key={s.key}
              style={{ width: `${(result[s.key] / total) * 100}%`, background: s.color }}
              title={`${s.label}: ${formatBRL(result[s.key])}`}
            />
          ) : null,
        )}
      </div>

      <table>
        <tbody>
          <tr className="sub"><td>Mercadoria</td><td>{formatBRL(result.merchandise)}</td></tr>
          <tr className="sub"><td>Frete internacional</td><td>{formatBRL(result.freight)}</td></tr>
          <tr className="sub"><td>Seguro internacional</td><td>{formatBRL(result.insurance)}</td></tr>
          {SEGMENTS.map((s) => (
            <tr key={s.key} className={s.key === "customsValue" ? "strong" : ""}>
              <td><i style={{ background: s.color }} />{s.label}</td>
              <td>{formatBRL(result[s.key])}</td>
            </tr>
          ))}
          <tr className="sub"><td>Base de cálculo do ICMS</td><td>{formatBRL(result.icmsBase)}</td></tr>
          <tr className="total"><td>Custo total estimado</td><td>{formatBRL(result.landedCost)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
