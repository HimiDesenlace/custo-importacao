# Custo de Importação — estimador didático

<!-- badges:inicio -->
[![CI](https://github.com/HimiDesenlace/custo-importacao/actions/workflows/ci.yml/badge.svg)](https://github.com/HimiDesenlace/custo-importacao/actions/workflows/ci.yml)
![Cobertura de linhas da lógica: 100%](https://img.shields.io/badge/cobertura-100%25-brightgreen)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)
[![Testar online](https://img.shields.io/badge/testar-online-2f5bea)](https://himidesenlace.github.io/custo-importacao/)
<!-- badges:fim -->

Calculadora que mostra, passo a passo, como o valor de uma mercadoria importada vira o **custo total no Brasil**: valor aduaneiro, II, IPI, PIS-Importação, COFINS-Importação e ICMS "por dentro".

![Tela do estimador com os dados de entrada à esquerda e a composição do custo à direita](docs/screenshot.png)

<details>
<summary>Tema escuro</summary>

![Estimador no tema escuro](docs/screenshot-escuro.png)

</details>

> ⚠️ **Estimativa simplificada para fins de estudo, não um cálculo oficial.** As alíquotas dependem da NCM, do regime tributário, do estado (ICMS), de acordos e benefícios fiscais, e existem despesas que não são modeladas aqui (taxa Siscomex, AFRMM, armazenagem, despachante etc.). **Nenhuma alíquota oficial está fixada no código**: quem usa informa todas. Para uma operação real, confirme com um despachante aduaneiro ou contador.

## Por que fiz

Curso Comércio Exterior e trabalho como SDR em uma consultoria de importação. A pergunta que mais aparece nas conversas com quem quer começar a importar é "quanto vai custar no fim?", e a resposta quase sempre surpreende, porque os tributos incidem **uns sobre os outros**. Fiz esta ferramenta para estudar a fórmula e conseguir explicar a conta de forma visual.

## A fórmula, em linguagem simples

1. **Valor aduaneiro (VA)**: mercadoria + frete internacional + seguro, convertidos para reais pela cotação informada.
2. **II (Imposto de Importação)**: alíquota de II sobre o VA.
3. **IPI**: alíquota de IPI sobre **VA + II** (o IPI cobra em cima do II).
4. **PIS-Importação e COFINS-Importação**: cada alíquota sobre o VA (regra geral simplificada).
5. **ICMS "por dentro"**: o ICMS faz parte da própria base. Por isso a base é
   `(VA + II + IPI + PIS + COFINS + outras despesas) ÷ (1 − alíquota do ICMS)`, e o ICMS é a alíquota sobre essa base.
6. **Custo total** = VA + todos os tributos + outras despesas. Com quantidade, a tela também mostra o custo por unidade.

Exemplo (o mesmo do botão "Exemplo", com valores **fictícios**): US$ 1.000 de mercadoria + US$ 100 de frete + US$ 10 de seguro, cotação R$ 5,00, R$ 200 de outras despesas e alíquotas ilustrativas de II 10%, IPI 5%, PIS 2%, COFINS 9% e ICMS 18%:

| Etapa | Conta | Resultado |
| --- | --- | --- |
| VA | (1.000 + 100 + 10) × 5 | R$ 5.550,00 |
| II | 10% × 5.550,00 | R$ 555,00 |
| IPI | 5% × (5.550,00 + 555,00) | R$ 305,25 |
| PIS | 2% × 5.550,00 | R$ 111,00 |
| COFINS | 9% × 5.550,00 | R$ 499,50 |
| Base ICMS | 7.220,75 ÷ 0,82 | R$ 8.805,79 |
| ICMS | 18% × 8.805,79 | R$ 1.585,04 |
| **Custo total** | | **R$ 8.805,79** |

Esse exemplo está nos testes automatizados, conferido à mão.

## Interface

- Mesma barra e identidade visual dos outros apps do portfólio, com tema claro/escuro (atalho **T**) salvo no navegador
- **Copiar resumo** (atalho **C**): a composição vai em texto puro, já com o aviso de que é estimativa didática
- Atalhos **E** carrega o exemplo, **L** limpa, **?** mostra a ajuda
- Resultado anunciado para leitores de tela e estado vazio explicando o que corrigir


<!-- qualidade:inicio -->
## Demonstração

**[▶ Testar online](https://himidesenlace.github.io/custo-importacao/)** · funciona no celular e pode ser instalado como app.

![Buscando a NCM de bicicletas, aplicando a PTAX e vendo o total](docs/demo.gif)

## Integração com os outros apps

Recebe a operação do [simulador de rota](https://himidesenlace.github.io/simulador-rota-importacao/) pelo link (`#importar=`): valores, frete, seguro, cotação, despesas e alíquotas só são aplicados depois de **Usar estes dados**.

## Novidades técnicas

- **Cotação PTAX do Banco Central**: último boletim de fechamento do dólar (API Olinda do BCB) com data e hora; "Usar PTAX" aplica e editar volta a "cotação manual". Cache do dia (horário de Brasília); sem internet usa o último valor guardado e avisa. A PTAX não tem yuan (CNY).
- **Busca de NCM (recorte estático e datado)**: 36 NCMs comuns em importação de pequeno porte, com o II sugerido pela regra "Anexo II quando a NCM aparece lá; senão, TEC do Anexo I". Fontes: planilha da Camex com os Anexos I a X da Resolução Gecex nº 272/2021 (atualizada em 25/11/2026) e a nomenclatura pública do Siscomex Classif (vigente em 05/12/2026). LETEC, Ex-tarifários, quotas e acordos são **sinalizados, não aplicados**. Não substitui a classificação fiscal feita por um profissional. Para atualizar, gere de novo `src/data/ncm-tec.json` a partir das planilhas novas e rode os testes.
- **Instalável (PWA)**: no celular ou no Chrome, "Instalar app"/"Adicionar à tela inicial". Depois da primeira visita funciona offline (service worker gerado pelo `vite-plugin-pwa`).

## Qualidade

| Verificação | Resultado |
| --- | --- |
| Testes de unidade (Vitest) | 36 passando · cobertura de linhas da lógica: 100% (mínimo exigido no CI: 85%) |
| Testes E2E (Playwright, build de produção) | 6 no desktop + 1 no celular (Pixel 7): cálculo e validação, PTAX aplicada e editável, offline sem cache e com cache, busca de NCM preenchendo o II com aviso de exceção e operação recebida do simulador |
| Lighthouse (desktop, exigido no CI) | Performance 100 · Acessibilidade 100 · Boas práticas 100 · SEO 100 |
| Lighthouse (celular, medido localmente) | Performance 100 · Acessibilidade 100 · Boas práticas 100 · SEO 100 |

Pontuações medidas em 05/12/2026 no build de produção. O workflow de CI roda checagem de tipos, testes com cobertura, build, E2E e o Lighthouse CI (falha se performance < 90 ou acessibilidade < 95) e guarda os relatórios como artefato. O deploy no GitHub Pages é feito pelo GitHub Actions. As decisões de arquitetura estão em [docs/adr](docs/adr/README.md).
<!-- qualidade:fim -->

## Stack

- React 19 + TypeScript, Vite
- Lógica de cálculo isolada em TypeScript puro (`src/lib`), sem dependência do React
- Vitest para testes unitários
- GitHub Actions rodando testes, checagem de tipos e build

## Como rodar localmente

> **Kit de interface:** este app usa o pacote [`kit-ui-portfolio`](https://github.com/HimiDesenlace/kit-ui-portfolio) por `file:../kit-ui-portfolio`. Clone os dois lado a lado antes do `npm install`:
>
> ```bash
> git clone https://github.com/HimiDesenlace/kit-ui-portfolio.git
> git clone https://github.com/HimiDesenlace/custo-importacao.git
> cd kit-ui-portfolio && npm install && cd ../custo-importacao && npm install
> ```
>
> Alternativa sem clonar o kit: `"kit-ui-portfolio": "github:HimiDesenlace/kit-ui-portfolio#v1.0.0"` no `package.json` (o kit tem um script que faz a troca). A escolha está em [docs/adr](docs/adr).

Requisito: Node.js 22.12 ou superior.

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # testes unitários
npm run build && npm run e2e   # testes E2E (Playwright) no build de produção
npm run build   # checagem de tipos + build de produção em dist/
```

## Estrutura

```
src/lib/importCost.ts   cálculo e validação (o coração do projeto)
src/lib/money.ts        centavos, arredondamento e formatação em R$
src/lib/parse.ts        leitura de números digitados com vírgula ou ponto
src/components/         campos do formulário e tabela/gráfico do resultado
test/                   testes unitários
```

## Decisões técnicas

- **Cálculo em centavos inteiros**: evita o erro clássico de ponto flutuante (`0,1 + 0,2 ≠ 0,3`). Cada tributo é arredondado ao centavo antes de entrar na base seguinte, e o arredondamento é "meio para cima", com correção para casos como `1,005`.
- **Lógica separada da interface**: `calculateImportCost` é uma função pura. Isso deixa os testes simples e permitiria reaproveitar a conta numa API ou CLI.
- **Validação explícita**: valores negativos, cotação zero, alíquota fora de 0–100% e ICMS de 100% (que tornaria a divisão impossível) geram mensagens de erro em vez de um número errado.
- **Nenhuma alíquota aplicada sem você ver**: os campos começam com um exemplo, e a busca de NCM só *sugere* o II a partir de um recorte datado e com fonte (ver ADR 0002). IPI, PIS, COFINS e ICMS dependem de cada caso e continuam sendo informados por você.
- **Entrada em formato brasileiro**: aceita `1.234,56` e também `1234.56`.

## Testes

39 testes unitários cobrem, entre outros: o exemplo calculado à mão, a invariante "custo total = soma das partes", tudo zerado (sem divisão por zero), alíquotas zeradas, limites de 0% e 100%, ICMS a 100% rejeitado, arredondamentos de meio centavo, cotação quebrada e leitura de números com vírgula. Mais 2 do resumo copiável (custo unitário só com quantidade, aviso sempre presente) e 10 do kit de interface compartilhado (tema, atalhos, tour e backup).

## O que aprendi

- Por que o ICMS "por dentro" deixa o custo final maior do que somar as alíquotas sugere.
- Como dinheiro em ponto flutuante dá errado e como evitar.
- Escrever os testes a partir de um exemplo feito à mão ajudou a achar o lugar certo de cada arredondamento.

## Próximos passos

- [ ] Opcional: salvar os dados numa conta (Supabase com login), para usar em mais de um aparelho. Hoje tudo fica no navegador, de propósito.
- [ ] Campos separados para taxa Siscomex, AFRMM e despesas locais
- [ ] Comparar dois cenários lado a lado (ex.: dois fornecedores ou dois portos)
- [ ] Exportar o resultado em PDF
- [ ] Salvar cenários no navegador (localStorage)

---

## English summary

**Custo de Importação** is a didactic import landed-cost estimator for Brazil. The user enters merchandise value, freight, insurance, exchange rate and their own tax rates (II, IPI, PIS, COFINS, ICMS); the app computes the customs value and the cascading tax breakdown, including the "tax-inclusive" ICMS base, plus total and per-unit cost. It is a study tool, **not** an official tax calculation, and no official rates are hardcoded. Built with React + TypeScript (Vite); the calculation is a pure, integer-cents TypeScript module covered by Vitest unit tests (edge cases: zeros, rounding, rate limits; 39 tests in total). Light/dark theme, keyboard shortcuts and a copyable plain-text summary are shared with the rest of the portfolio. Run with `npm install && npm run dev`.

## Licença

[MIT](LICENSE)
