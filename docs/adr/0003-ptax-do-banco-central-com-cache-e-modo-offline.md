# 0003 — PTAX do Banco Central com cache e modo offline

Registrada em 05/12/2026 · Situação: aceita

## Contexto

A cotação é o campo que mais muda o total.

## Decisão

- Painel do kit: último boletim de fechamento da API Olinda (BCB), cache do dia (horário de Brasília), data do boletim visível.
- "Usar PTAX" aplica; editar volta a "cotação manual". Sem internet usa o cache e avisa; sem cache, deixa digitar.
- Nos testes a rede do BCB nunca é chamada (mock).

## Alternativas consideradas

- Cotação automática sem clique: mudaria o total sem o usuário perceber.

## Consequências

- Funciona offline como PWA; a PTAX não tem CNY, então a moeda é o dólar.
