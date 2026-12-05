import { expect, handoffHash, noHorizontalScroll, test } from "./fixtures.ts";

test("calcula o exemplo e recalcula ao mudar um campo @celular", async ({ page }) => {
  await page.goto("./");
  const total = page.locator(".headline strong");
  await expect(total).toHaveText("R$ 8.805,79");
  await page.getByLabel("II", { exact: true }).fill("20");
  await expect(total).not.toHaveText("R$ 8.805,79");
  await page.getByLabel("Cotação (R$ por unidade)").fill("abc");
  await expect(page.getByText("Corrija os campos destacados")).toBeVisible();
  await noHorizontalScroll(page);
});

test("PTAX do Banco Central: mostra a data do boletim, aplica e continua editável", async ({ page }) => {
  await page.goto("./");
  const ptax = page.getByTestId("ptax");
  await expect(ptax).toContainText("R$ 5,6934");
  await expect(ptax).toContainText("fechamento de 04/12/2026 13:09");
  await expect(ptax).toContainText("cotação manual");
  await ptax.getByRole("button", { name: "Usar PTAX" }).click();
  await expect(page.getByLabel("Cotação (R$ por unidade)")).toHaveValue("5,6934");
  await expect(ptax).toContainText("em uso");
  await page.getByLabel("Cotação (R$ por unidade)").fill("5,8");
  await expect(ptax).toContainText("cotação manual");
});

test.describe("sem internet", () => {
  test.use({ ptax: "offline" });

  test("sem cache: avisa e deixa digitar a cotação", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".ui-ptax")).toContainText("Sem PTAX agora");
    await expect(page.locator(".headline strong")).toHaveText("R$ 8.805,79");
  });

  test("com cache de outro dia: usa o valor guardado e diz que é do cache", async ({ page }) => {
    await page.addInitScript(() => {
      const q = { moeda: "USD", compra: 5.61, venda: 5.6123, dataHora: "2026-11-27 13:05", boletim: "Fechamento", consultadoEm: "2026-11-27T16:10:00.000Z" };
      localStorage.setItem("estagio:ptax:USD", JSON.stringify(q));
    });
    await page.goto("./");
    const ptax = page.getByTestId("ptax");
    await expect(ptax).toContainText("R$ 5,6123");
    await expect(ptax).toContainText("sem conexão: valor guardado");
  });
});

test("busca de NCM preenche o II e avisa sobre exceções", async ({ page }) => {
  await page.goto("./");
  await page.getByLabel("Buscar NCM para sugerir o II (opcional)").fill("bicicleta");
  await page.getByRole("button", { name: /8712\.00\.10/ }).click();
  await expect(page.getByLabel("II", { exact: true })).toHaveValue("18");
  await expect(page.locator(".ncm-picked")).toContainText("a TEC é 20%");
  await expect(page.locator(".ncm-warn")).toContainText("LETEC");
  await page.getByLabel("Buscar NCM para sugerir o II (opcional)").fill("8517");
  await expect(page.getByRole("button", { name: /8517\.13\.00/ })).toBeVisible();
});

test("dados do simulador: confirma antes de preencher", async ({ page }) => {
  const op = { descricao: "Garrafa térmica · Loja Exemplo", mercadoria: 19200, frete: 4000, seguro: 50, cotacao: 5.6934, despesasBRL: 8000, quantidade: 6000, aliquotas: { ii: 18, ipi: 9.75, pis: 2.1, cofins: 9.65, icms: 17 } };
  await page.goto(`./${handoffHash("simulador-rota-importacao", "custo-importacao", "operacao", op)}`);
  const banner = page.getByRole("region", { name: "Dados recebidos de outro app" });
  await expect(banner).toContainText("Simulador de Rota");
  await expect(page.getByLabel("Mercadoria (FOB)")).toHaveValue("1000");
  await banner.getByRole("button", { name: "Usar estes dados" }).click();
  await expect(page.getByLabel("Mercadoria (FOB)")).toHaveValue("19200");
  await expect(page.getByLabel("Cotação (R$ por unidade)")).toHaveValue("5,6934");
  await expect(page.getByLabel("COFINS-Imp.")).toHaveValue("9,65");
  await expect(page).not.toHaveURL(/importar=/);
});
