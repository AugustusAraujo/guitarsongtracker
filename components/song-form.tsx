"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RichTextEditor } from "@/components/rich-text-editor";
import { deleteSongAction, saveSongAction, type SongFormState } from "@/lib/actions/songs";
import { DIFFICULTIES, SONG_STATUSES, STATUS_LABELS, type Song } from "@/lib/types";

export function SongForm({ song }: { song?: Song }) {
  const [state, formAction, pending] = useActionState<SongFormState, FormData>(
    saveSongAction,
    {}
  );
  const [notes, setNotes] = useState(song?.notes ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {song ? <input type="hidden" name="id" value={song.id} /> : null}
      <input type="hidden" name="notes" value={notes} />

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          name="title"
          defaultValue={song?.title ?? ""}
          placeholder="Ex: Blackbird — The Beatles"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="difficulty">Dificuldade</Label>
          <Select
            name="difficulty"
            defaultValue={String(song?.difficulty ?? 0)}
          >
            <SelectTrigger id="difficulty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTIES.map((d, i) => (
                <SelectItem key={d} value={String(i)}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={song?.status ?? "para_aprender"}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SONG_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="tab_url">Link da tab</Label>
        <Input
          id="tab_url"
          name="tab_url"
          type="url"
          defaultValue={song?.tab_url ?? ""}
          placeholder="https://tabs.ultimate-guitar.com/..."
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Observações</Label>
        <RichTextEditor value={notes} onChange={setNotes} />
        <p className="text-xs text-muted-foreground">
          Negrito, itálico, listas e links são suportados.
        </p>
      </div>

      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <div>
          {song ? (
            <DeleteButton songId={song.id} title={song.title} />
          ) : null}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={song ? `/songs/${song.id}` : "/"}>Cancelar</Link>
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function DeleteButton({ songId, title }: { songId: string; title: string }) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      type="button"
      variant="destructive"
      disabled={pending}
      onClick={async () => {
        if (!confirm(`Excluir "${title}"?`)) return;
        setPending(true);
        const formData = new FormData();
        formData.set("id", songId);
        await deleteSongAction(formData);
      }}
    >
      <Trash2 className="size-4" /> Excluir
    </Button>
  );
}
