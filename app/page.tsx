import Link from "next/link";
import { Plus } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { SearchBar } from "@/components/search-bar";
import { SongCard } from "@/components/song-card";
import { SongsPagination } from "@/components/songs-pagination";
import { Button } from "@/components/ui/button";
import { getDb } from "@/lib/cloudflare";
import { listSongs } from "@/lib/songs";
import { canWrite, requireUser } from "@/lib/session";
import { PAGE_SIZE } from "@/lib/types";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await requireUser();
  const writable = canWrite(session);

  const params = await searchParams;
  const q = firstParam(params.q);
  const status = firstParam(params.status);
  const difficultyParam = firstParam(params.difficulty);
  const difficulty =
    difficultyParam !== "" && difficultyParam !== "all" && /^[0-4]$/.test(difficultyParam)
      ? Number(difficultyParam)
      : undefined;
  const pageParam = firstParam(params.page);
  const page = Number.parseInt(pageParam, 10) || 1;

  const statusFilter =
    status !== "" && status !== "all" ? status : undefined;

  const result = await listSongs(
    getDb(),
    { q, status: statusFilter, difficulty, page, pageSize: PAGE_SIZE }
  );

  return (
    <div className="min-h-svh">
      <AppHeader />
      <main className="mx-auto flex max-w-5xl flex-col px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Minhas músicas</h1>
            <p className="text-sm text-muted-foreground">
              {result.total} música{result.total === 1 ? "" : "s"} registrada
              {result.total === 1 ? "" : "s"}
            </p>
          </div>
          {writable ? (
            <Button asChild>
              <Link href="/songs/new">
                <Plus className="size-4" /> Nova música
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="mb-6">
          <SearchBar
            q={q}
            status={statusFilter ?? ""}
            difficulty={difficulty !== undefined ? String(difficulty) : ""}
          />
        </div>

        {result.songs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-12 text-center">
            <p className="text-muted-foreground">
              {q || status || difficulty !== undefined
                ? "Nenhuma música encontrada para esta busca."
                : "Você ainda não registrou nenhuma música."}
            </p>
            {writable ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/songs/new">
                  <Plus className="size-4" /> Adicionar música
                </Link>
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.songs.map((song) => (
              <SongCard key={song.id} song={song} />
            ))}
          </div>
        )}

        <SongsPagination
          result={result}
          q={q}
          status={statusFilter ?? ""}
          difficulty={difficulty !== undefined ? String(difficulty) : ""}
        />
      </main>
    </div>
  );
}
