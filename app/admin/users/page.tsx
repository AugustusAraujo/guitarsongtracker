import { AppHeader } from "@/components/app-header";
import { UsersPanel } from "@/components/users-panel";
import { getDb } from "@/lib/cloudflare";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: number;
};

export default async function AdminUsersPage() {
  await requireAdmin();

  const { results } = await getDb()
    .prepare(
      'SELECT "id", "name", "email", "role", "createdAt" FROM "user" ORDER BY "createdAt" ASC'
    )
    .run<AdminUser>();

  return (
    <div className="min-h-svh">
      <AppHeader />
      <main className="mx-auto flex max-w-3xl flex-col px-6 py-8">
        <h1 className="mb-1 text-2xl font-bold">Usuários e permissões</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Adicione pessoas com permissão de escrita ou apenas leitura.
        </p>
        <UsersPanel users={results ?? []} />
      </main>
    </div>
  );
}
