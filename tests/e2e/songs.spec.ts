import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("admin@example.com");
  await page.getByLabel("Senha").fill("password123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Minhas músicas" })).toBeVisible();
}

async function createSong(
  page: import("@playwright/test").Page,
  title: string,
  opts: { notes?: string; bold?: boolean } = {}
) {
  await page.goto("/songs/new");
  await page.getByLabel("Título *").fill(title);
  if (opts.notes) {
    await page.locator(".tiptap").fill(opts.notes);
    if (opts.bold) {
      await page.locator(".tiptap").selectText();
      await page.getByRole("button", { name: "Negrito" }).click();
    }
  }
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
}

test.describe("músicas", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("cria música com rich text e visualiza", async ({ page }) => {
    await createSong(page, "Blackbird", { notes: "Solo em G", bold: true });

    // Nota renderizada com negrito
    const strong = page.locator(".tiptap strong");
    await expect(strong).toHaveText("Solo em G");

    // Badge de status e dificuldade padrão
    await expect(page.locator('[data-slot="badge"]', { hasText: "Iniciante" })).toBeVisible();
    await expect(page.locator('[data-slot="badge"]', { hasText: "Para aprender" })).toBeVisible();

    // Aparece na listagem
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Blackbird/ }).first()).toBeVisible();
  });

  test("edita uma música", async ({ page }) => {
    await createSong(page, "Wish You Were Here");
    await page.getByLabel("Título *").fill("Wish You Were Here (v2)");
    await page.getByRole("button", { name: "Salvar" }).click();
    await expect(page.getByRole("heading", { name: "Wish You Were Here (v2)" })).toBeVisible();
  });

  test("busca por título filtra resultados", async ({ page }) => {
    await createSong(page, "Nothing Else Matters");
    await createSong(page, "Tears in Heaven");

    await page.goto("/");
    await page.getByPlaceholder("Buscar por título...").fill("nothing");
    await page.getByRole("button", { name: "Filtrar" }).click();

    await expect(page.getByRole("link", { name: /Nothing Else Matters/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Tears in Heaven/ })).toHaveCount(0);
  });

  test("pagina resultados", async ({ page }) => {
    const prefix = "Pag Song";
    for (let i = 1; i <= 13; i++) {
      await createSong(page, `${prefix} ${String(i).padStart(2, "0")}`);
    }

    await page.goto("/");
    await page.getByPlaceholder("Buscar por título...").fill(prefix);
    await page.getByRole("button", { name: "Filtrar" }).click();

    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    await expect(page.getByRole("link", { name: /Pag Song/ })).toHaveCount(12);

    await page.getByRole("link", { name: "Próxima" }).click();
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await expect(page.getByRole("link", { name: /Pag Song/ })).toHaveCount(1);
  });
});
