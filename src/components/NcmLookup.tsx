import { useId, useState } from "react";
import { ANNEX_LABEL, NCM_DATA, brDate, formatRate, searchNcm, type NcmItem } from "../lib/ncm.ts";

/** Busca de NCM que preenche o II. O campo II continua editável. */
export function NcmLookup({ onPick }: { onPick: (item: NcmItem) => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<NcmItem | null>(null);
  const results = searchNcm(query);
  const choose = (item: NcmItem) => {
    setPicked(item);
    setQuery("");
    onPick(item);
  };
  return (
    <div className="ncm">
      <label htmlFor={`${id}-q`}>Buscar NCM para sugerir o II (opcional)</label>
      <input
        id={`${id}-q`}
        type="search"
        placeholder="Ex.: 8517, luminária, bicicleta"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-controls={query.trim() ? `${id}-list` : undefined}
        autoComplete="off"
      />
      {query.trim() && (
        <ul id={`${id}-list`} className="ncm-results" aria-label="NCMs encontradas">
          {results.length === 0 && <li className="muted">Nenhuma NCM deste recorte bate com a busca. Digite o II à mão.</li>}
          {results.map((item) => (
            <li key={item.ncm}>
              <button type="button" onClick={() => choose(item)}>
                <b>{item.ncm}</b> {item.nome} <span className="muted">· II {formatRate(item.ii)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {picked && (
        <div className="ncm-picked" role="status">
          <p>
            <b>{picked.ncm}</b> · {picked.nome}: II de <b>{formatRate(picked.ii)}</b> preenchido
            {picked.ii !== picked.tec && <> (a TEC é {formatRate(picked.tec)}; o Brasil aplica outra alíquota pelo Anexo II)</>}.
          </p>
          <p className="muted small">{picked.posicao} — {picked.descricao}</p>
          {(picked.excecoes.length > 0 || picked.bitbk) && (
            <p className="ncm-warn">
              Atenção: {picked.bitbk && <>é bem de {picked.bitbk === "BIT" ? "informática e telecomunicações (BIT)" : "capital (BK)"}, pode haver ex-tarifário. </>}
              {picked.excecoes.length > 0 && <>Também aparece em {picked.excecoes.map((e) => `${e} (${ANNEX_LABEL[e]})`).join(", ")}: a alíquota pode mudar por quota, prazo ou descrição. </>}
              Confirme no despachante.
            </p>
          )}
        </div>
      )}
      <p className="muted small">
        Recorte de {NCM_DATA.itens.length} NCMs comuns, atualizado em {brDate(NCM_DATA.atualizadoEm)}. Fontes:{" "}
        {NCM_DATA.fontes.map((f, i) => (
          <span key={f.url}>
            {i > 0 && " e "}
            <a href={f.url} target="_blank" rel="noreferrer">{f.nome.split(" — ")[0]}</a>
          </span>
        ))}
        . Ex-tarifários, LETEC e quotas não são aplicados automaticamente.
      </p>
    </div>
  );
}
