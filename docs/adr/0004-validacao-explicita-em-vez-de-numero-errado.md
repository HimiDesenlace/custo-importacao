# 0004 — Validação explícita em vez de número errado

Registrada em 05/12/2026 · Situação: aceita

## Contexto

Uma calculadora que devolve um número com entrada absurda é pior que uma que avisa.

## Decisão

- Valores negativos, cotação zero, alíquota fora de 0–100% e ICMS de 100% geram mensagem de erro no campo.
- Aceita formato brasileiro (`1.234,56`) e `1234.56`.

## Alternativas consideradas

- Corrigir silenciosamente (ex.: tratar negativo como zero).

## Consequências

- O E2E confere que um campo inválido mostra o aviso.
