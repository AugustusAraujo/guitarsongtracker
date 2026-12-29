import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ListResult } from "@/lib/songs";

export function SongsPagination({
  result,
  q,
  status,
  difficulty,
}: {
  result: ListResult;
  q: string;
  status: string;
  difficulty: string;
}) {
  if (result.totalPages <= 1) return null;

  function pageHref(page: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (difficulty) params.set("difficulty", difficulty);
    params.set("page", String(page));
    return `/?${params.toString()}`;
  }

  const hasPrev = result.page > 1;
  const hasNext = result.page < result.totalPages;

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-2"
      aria-label="Paginação"
    >
      <Button variant="outline" size="sm" asChild disabled={!hasPrev} aria-disabled={!hasPrev} className={hasPrev ? "" : "pointer-events-none opacity-50"}>
        <Link href={pageHref(result.page - 1)}>
          <ChevronLeft className="size-4" /> Anterior
        </Link>
      </Button>
      <span className="text-sm text-muted-foreground">
        Página {result.page} de {result.totalPages} · {result.total} música
        {result.total === 1 ? "" : "s"}
      </span>
      <Button variant="outline" size="sm" asChild disabled={!hasNext} aria-disabled={!hasNext} className={hasNext ? "" : "pointer-events-none opacity-50"}>
        <Link href={pageHref(result.page + 1)}>
          Próxima <ChevronRight className="size-4" />
        </Link>
      </Button>
    </nav>
  );
}
