import { expect, test } from "@playwright/test";

async function loginAdmin(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("admin@example.com");
  await page.getByLabel("Senha").fill("password123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Minhas músicas" })).toBeVisible();
}

test.describe("permissões", () => {
  test.beforeEach(async ({ page }) => {
    await loginAdmin(page);
  });

  test("admin cria usuário somente leitura que não pode editar", async ({ page, browser }) => {
    // Cria usuário readOnly via painel
    await page.goto("/admin/users");
    await page.getByRole("button", { name: "Adicionar pessoa" }).click();
    await page.getByLabel("Nome").fill("Leitor");
    await page.getByLabel("E-mail").fill("leitor@example.com");
    await page.getByLabel("Senha inicial (mín. 8)").fill("password789");
    await page.getByRole("combobox").first().click();
    await page.getByRole("option", { name: "Somente leitura" }).click();
    await page.getByRole("button", { name: "Criar", exact: true }).click();
    await expect(page.getByText("leitor@example.com")).toBeVisible();

    // Login como leitor em um contexto novo
    const readerContext = await browser.newContext();
    const reader = await readerContext.newPage();
    await reader.goto("/login");
    await reader.getByLabel("E-mail").fill("leitor@example.com");
    await reader.getByLabel("Senha").fill("password789");
    await reader.getByRole("button", { name: "Entrar" }).click();

    // Pode ver a lista, mas sem botão de criar
    await expect(reader.getByRole("heading", { name: "Minhas músicas" })).toBeVisible();
    await expect(reader.getByRole("link", { name: /Nova música/ })).toHaveCount(0);
    await expect(reader.getByText("Somente leitura")).toBeVisible();

    // Sem acesso ao painel de usuários
    await reader.goto("/admin/users");
    await expect(reader.getByRole("heading", { name: "Usuários e permissões" })).toHaveCount(0);

    await readerContext.close();
  });
});
