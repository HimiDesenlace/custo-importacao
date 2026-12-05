# 0002 — Recorte estático e datado da TEC em vez de API ao vivo

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Sugerir o II a partir da NCM ajuda muito, mas a nomenclatura do Siscomex não permite chamada direta do navegador (sem CORS) e o arquivo é grande e lento.

## Decisão

- `src/data/ncm-tec.json` tem 36 NCMs comuns em importação de pequeno porte, geradas por script a partir da planilha da Camex (Anexos I a X da Resolução Gecex nº 272/2021, atualizada em 25/11/2026) e da nomenclatura do Siscomex (vigente em 05/12/2026).
- Regra: II = alíquota do Anexo II quando a NCM aparece lá; senão, a TEC do Anexo I.
- LETEC, Ex-tarifários, quotas e acordos são sinalizados, nunca aplicados.
- A busca só preenche o campo II, que continua editável; a fonte e a data aparecem na tela.

## Alternativas consideradas

- Proxy próprio para o Siscomex: exigiria servidor e manutenção.
- Base completa (10 mil+ NCMs): pesada para um app estático e difícil de revisar.

## Consequências

- Precisa ser regenerado quando a Camex atualizar a planilha (o README explica como).
- Não substitui a classificação fiscal feita por um profissional.
