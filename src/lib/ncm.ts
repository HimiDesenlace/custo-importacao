import data from "../data/ncm-tec.json";

/**
 * Subconjunto estático de NCMs comuns em importações da China, com a alíquota do II.
 * Gerado das planilhas oficiais (Camex/MDIC, atualizada em 25/11/2026, e Siscomex Classif,
 * vigente em 05/12/2026). Não há fonte oficial com CORS para consultar a TEC no navegador,
 * por isso o recorte vai junto com o app, com data e fonte visíveis.
 */
export interface NcmItem {
  ncm: string;
  nome: string;
  posicao: string;
  descricao: string;
  /** TEC do Anexo I (%). */
  tec: number;
  /** Alíquota de II aplicada pelo Brasil (Anexo II quando houver, senão a TEC). */
  ii: number;
  bitbk: "BIT" | "BK" | null;
  /** Outros anexos da Resolução Gecex 272/2021 em que a NCM aparece. */
  excecoes: string[];
}

export interface NcmData {
  atualizadoEm: string;
  fontes: { nome: string; url: string }[];
  regra: string;
  itens: NcmItem[];
}

export const NCM_DATA = data as NcmData;

export const ANNEX_LABEL: Record<string, string> = {
  "Anexo IV": "redução por desabastecimento",
  "Anexo V": "Lista de Exceções à TEC (LETEC)",
  "Anexo VI": "exceções de informática e bens de capital (LEBIT/BK)",
  "Anexo VIII": "concessões na OMC",
  "Anexo IX": "elevação por desequilíbrio comercial (DCC)",
  "Anexo X": "exceções automotivas (ACE-14)",
  "Anexo XI": "exceções temporárias (LETEC+)",
};

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Busca por código (só dígitos, por prefixo) ou por palavras no nome e na descrição. */
export function searchNcm(query: string, items: NcmItem[] = NCM_DATA.itens, limit = 8): NcmItem[] {
  const q = normalize(query.trim());
  if (!q) return [];
  const digits = q.replace(/[.\s-]/g, "");
  if (/^\d+$/.test(digits)) return items.filter((i) => i.ncm.replace(/\./g, "").startsWith(digits)).slice(0, limit);
  const words = q.split(/\s+/).filter(Boolean);
  return items
    .filter((i) => {
      const hay = normalize(`${i.nome} ${i.descricao} ${i.posicao}`);
      return words.every((w) => hay.includes(w));
    })
    .slice(0, limit);
}

export const formatRate = (n: number) => `${String(n).replace(".", ",")}%`;

/** Data AAAA-MM-DD em formato brasileiro. */
export const brDate = (iso: string) => iso.split("-").reverse().join("/");
