/**
 * Converte o texto digitado em número aceitando os formatos brasileiro e internacional:
 * "1.234,56" -> 1234.56 | "1234,56" -> 1234.56 | "1234.56" -> 1234.56.
 * Texto vazio vira `emptyAs` (padrão NaN, que a validação acusa).
 */
export function parseDecimal(raw: string, emptyAs = Number.NaN): number {
  const text = raw.trim().replace(/\s/g, "");
  if (text === "") return emptyAs;
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}
