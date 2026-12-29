import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { requireUser, roleOf } from "@/lib/session";
import { ROLE_LABELS } from "@/lib/auth";

export async function AppHeader() {
  const session = await requireUser();
  const role = roleOf(session);

  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="text-lg font-bold">
          🎸 Guitar Song Tracker
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {session.user.name} · {ROLE_LABELS[role]}
          </span>
          {role === "admin" ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/users">Usuários</Link>
            </Button>
          ) : null}
          <form action={logoutAction}>
            <Button variant="ghost" size="sm" type="submit">
              Sair
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
