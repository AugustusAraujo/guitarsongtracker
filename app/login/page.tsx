import { getDb } from "@/lib/cloudflare";
import { LoginForm } from "@/components/login-form";
import { CreateAdminForm } from "@/components/create-admin-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const db = getDb();
  const userCount = await db
    .prepare('SELECT COUNT(*) AS "count" FROM "user"')
    .first<{ count: number }>();
  const isFirstAccess = (userCount?.count ?? 0) === 0;

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center text-2xl font-bold">
          Guitar Song Tracker
        </h1>
        <p className="mb-6 text-center text-sm text-muted-foreground">
          {isFirstAccess
            ? "Primeiro acesso: crie sua conta de administrador."
            : "Entre com sua conta para continuar."}
        </p>
        {isFirstAccess ? <CreateAdminForm /> : <LoginForm />}
      </div>
    </main>
  );
}
