import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { NotesDisplay } from "@/components/notes-display";
import { SongForm } from "@/components/song-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getDb } from "@/lib/cloudflare";
import { getSong } from "@/lib/songs";
import { canWrite, requireUser } from "@/lib/session";
import { DIFFICULTIES, STATUS_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SongPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireUser();
  const writable = canWrite(session);

  const { id } = await params;
  const song = await getSong(getDb(), id);
  if (!song) notFound();

  return (
    <div className="min-h-svh">
      <AppHeader />
      <main className="mx-auto flex max-w-2xl flex-col px-6 py-8">
        <Button variant="ghost" size="sm" asChild className="mb-4 self-start">
          <Link href="/">
            <ArrowLeft className="size-4" /> Voltar
          </Link>
        </Button>

        <h1 className="text-2xl font-bold">{song.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{DIFFICULTIES[song.difficulty]}</Badge>
          <Badge variant="secondary">{STATUS_LABELS[song.status]}</Badge>
          {song.tab_url ? (
            <Button variant="link" size="sm" asChild className="h-auto p-0">
              <a href={song.tab_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3" /> Ver tab
              </a>
            </Button>
          ) : null}
        </div>

        <Separator className="my-6" />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Observações</CardTitle>
          </CardHeader>
          <CardContent>
            {writable ? (
              <SongForm song={song} />
            ) : (
              <NotesDisplay notes={song.notes} />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
