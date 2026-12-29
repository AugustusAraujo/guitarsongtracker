import { AppHeader } from "@/components/app-header";
import { SongForm } from "@/components/song-form";
import { requireWritable } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function NewSongPage() {
  await requireWritable();

  return (
    <div className="min-h-svh">
      <AppHeader />
      <main className="mx-auto flex max-w-2xl flex-col px-6 py-8">
        <h1 className="mb-6 text-2xl font-bold">Nova música</h1>
        <SongForm />
      </main>
    </div>
  );
}
