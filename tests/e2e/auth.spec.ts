import { expect, test } from "@playwright/test";

test.describe("primeiro acesso e login", () => {
  test("wizard de admin no primeiro acesso e login posterior", async ({ page }) => {
    await page.goto("/");

    // Primeiro acesso: wizard de criação do admin
    await expect(page.getByText("crie sua conta de administrador", { exact: false })).toBeVisible();
    await page.getByLabel("Seu nome").fill("Gustin");
    await page.getByLabel("E-mail").fill("admin@example.com");
    await page.getByLabel("Senha (mín. 8 caracteres)").fill("password123");
    await page.getByRole("button", { name: "Criar administrador" }).click();

    // Logado: vê a lista vazia
    await expect(page.getByRole("heading", { name: "Minhas músicas" })).toBeVisible();
    await expect(page.getByText("0 músicas registradas")).toBeVisible();

    // Logout
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page.getByText("Entre com sua conta para continuar.")).toBeVisible();

    // Login normal
    await page.getByLabel("E-mail").fill("admin@example.com");
    await page.getByLabel("Senha").fill("password123");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("heading", { name: "Minhas músicas" })).toBeVisible();
  });

  test("login inválido mostra erro", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("E-mail").fill("admin@example.com");
    await page.getByLabel("Senha").fill("senhaerrada1");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("E-mail ou senha inválidos.")).toBeVisible();
  });
});
