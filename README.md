# Guitar Song Tracker

Tracker de músicas que estou aprendendo na guitarra. Next.js 16 (App Router) +
Cloudflare Workers (via `@opennextjs/cloudflare`) + D1 (SQLite) + better-auth +
shadcn/ui + Tiptap.

## Funcionalidades

- Login e-mail/senha (better-auth). No primeiro acesso a página de login vira um
  wizard de criação do administrador.
- Músicas com título (obrigatório), observações em rich text (negrito, itálico,
  links, listas — Tiptap, salvo como JSON), dificuldade (Iniciante, Fácil, Médio,
  Difícil, Avançado), link da tab e status (para aprender, aprendendo,
  parcialmente aprendida, aprendida).
- Lista com busca por título, filtros por status/dificuldade e paginação
  server-side (12 por página).
- Painel `/admin/users` (só admin): adicionar pessoas com permissão de
  leitura/escrita, trocar permissões e revogar sessões.

## Desenvolvimento local (sem Docker)

```bash
npm install
npm run db:migrate:local   # aplica migrations no D1 local (.wrangler/state)
npm run dev                # http://localhost:3000
```

As variáveis locais ficam em `.dev.vars` (`BETTER_AUTH_SECRET`,
`BETTER_AUTH_URL`). O `next dev` usa bindings locais do Wrangler
(`initOpenNextCloudflareForDev`).

## Desenvolvimento local (Docker)

```bash
docker compose up
```

Sobe o app em http://localhost:3000 com D1 local persistido no volume
`d1_state`. (workerd requer glibc — por isso a imagem é `node:22`, não Alpine.)

## Testes

```bash
npm test           # integração (vitest + @cloudflare/vitest-plugin, workerd + D1 isolado)
npm run test:e2e   # e2e (Playwright) — sobe o dev server com banco limpo
```

## Deploy (Cloudflare Workers)

1. Crie o D1 e substitua o `database_id` no `wrangler.jsonc`:
   ```bash
   npx wrangler d1 create guitarsongtracker
   ```
2. Aplique as migrations remotas:
   ```bash
   npm run db:migrate:remote
   ```
3. Configure os secrets:
   ```bash
   npx wrangler secret put BETTER_AUTH_SECRET
   npx wrangler secret put BETTER_AUTH_URL   # ex: https://guitarsongtracker.seu-dominio.workers.dev
   ```
4. Publique:
   ```bash
   npm run deploy
   ```

## Estrutura

- `app/` — páginas (login, lista, músicas, admin) e rota do better-auth
- `lib/` — auth (better-auth + plugin admin), queries D1 (`songs.ts`),
  server actions, sessão/roles
- `migrations/` — schema D1 (tabelas do better-auth + `song`)
- `tests/integration/` — vitest; `tests/e2e/` — Playwright
- `proxy.ts` — redirect otimista para /login (validação real nas páginas/actions)
