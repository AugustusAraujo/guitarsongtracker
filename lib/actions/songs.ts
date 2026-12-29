"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/cloudflare";
import { requireWritable } from "@/lib/session";
import { createSong, deleteSong, updateSong } from "@/lib/songs";
import { SONG_STATUSES } from "@/lib/types";

const songSchema = z.object({
  title: z.string().trim().min(1, "O título é obrigatório."),
  notes: z
    .string()
    .nullable()
    .refine((v) => v === null || v === undefined || v === "" || isValidJson(v), {
      message: "Conteúdo das observações inválido.",
    })
    .transform((v) => (v === "" || v === undefined ? null : v)),
  difficulty: z.coerce.number().int().min(0).max(4),
  tab_url: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v))
    .refine((v) => v === null || /^https?:\/\//.test(v), {
      message: "O link da tab deve ser uma URL http(s).",
    }),
  status: z.enum(SONG_STATUSES),
});

function isValidJson(value: string): boolean {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

export type SongFormState = { error?: string };

export async function saveSongAction(
  _prev: SongFormState,
  formData: FormData
): Promise<SongFormState> {
  await requireWritable();

  const id = formData.get("id");
  const parsed = songSchema.safeParse({
    title: formData.get("title"),
    notes: (formData.get("notes") as string | null) ?? null,
    difficulty: formData.get("difficulty") ?? 0,
    tab_url: formData.get("tab_url"),
    status: formData.get("status") ?? "para_aprender",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const db = getDb();
  const data = parsed.data;

  if (typeof id === "string" && id !== "") {
    const song = await updateSong(db, id, data);
    if (!song) return { error: "Música não encontrada." };
    revalidatePath("/");
    revalidatePath(`/songs/${id}`);
    redirect(`/songs/${id}`);
  } else {
    const songId = crypto.randomUUID();
    await createSong(db, { id: songId, ...data });
    revalidatePath("/");
    redirect(`/songs/${songId}`);
  }
}

export async function deleteSongAction(formData: FormData) {
  await requireWritable();
  const id = formData.get("id");
  if (typeof id !== "string") return;
  await deleteSong(getDb(), id);
  revalidatePath("/");
  redirect("/");
}
