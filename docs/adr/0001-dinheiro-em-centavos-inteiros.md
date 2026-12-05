# 0001 — Dinheiro em centavos inteiros

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Tributos em cascata (II, IPI, PIS, COFINS, ICMS por dentro) acumulam erro de ponto flutuante (`0,1 + 0,2 ≠ 0,3`).

## Decisão

- Todo valor vira centavos inteiros; cada tributo é arredondado ao centavo antes de entrar na base seguinte (meio para cima, com correção para casos como `1,005`).
- `calculateImportCost` é função pura; a tela só formata.

## Alternativas consideradas

- `number` com `toFixed` no fim: o erro aparece em somas longas.

## Consequências

- Resultado reproduzível e testado contra contas feitas à mão.
