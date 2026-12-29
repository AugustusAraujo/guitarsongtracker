import { SONG_STATUSES, type Song, type SongStatus } from "./types";

export type ListParams = {
  q?: string;
  status?: string;
  difficulty?: number;
  page: number;
  pageSize: number;
};

export type ListResult = {
  songs: Song[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function buildWhere(params: ListParams): { where: string; binds: (string | number)[] } {
  const conditions: string[] = [];
  const binds: (string | number)[] = [];

  if (params.q && params.q.trim() !== "") {
    conditions.push('LOWER("title") LIKE ?');
    binds.push(`%${params.q.trim().toLowerCase()}%`);
  }
  if (params.status && (SONG_STATUSES as readonly string[]).includes(params.status)) {
    conditions.push('"status" = ?');
    binds.push(params.status);
  }
  if (params.difficulty !== undefined && params.difficulty >= 0 && params.difficulty <= 4) {
    conditions.push('"difficulty" = ?');
    binds.push(params.difficulty);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { where, binds };
}

export async function listSongs(db: D1Database, params: ListParams): Promise<ListResult> {
  const { where, binds } = buildWhere(params);
  const page = Math.max(1, params.page);

  const totalRow = await db
    .prepare(`SELECT COUNT(*) AS "count" FROM "song" ${where}`)
    .bind(...binds)
    .first<{ count: number }>();

  const total = totalRow?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * params.pageSize;

  const { results } = await db
    .prepare(
      `SELECT * FROM "song" ${where} ORDER BY "updated_at" DESC LIMIT ? OFFSET ?`
    )
    .bind(...binds, params.pageSize, offset)
    .run<Song>();

  return {
    songs: results ?? [],
    total,
    page: safePage,
    pageSize: params.pageSize,
    totalPages,
  };
}

export async function getSong(db: D1Database, id: string): Promise<Song | null> {
  return db.prepare(`SELECT * FROM "song" WHERE "id" = ?`).bind(id).first<Song>();
}

export async function createSong(
  db: D1Database,
  input: { id: string; title: string; notes: string | null; difficulty: number; tab_url: string | null; status: SongStatus }
): Promise<Song> {
  const now = Math.floor(Date.now() / 1000);
  await db
    .prepare(
      `INSERT INTO "song" ("id", "title", "notes", "difficulty", "tab_url", "status", "created_at", "updated_at")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(input.id, input.title, input.notes, input.difficulty, input.tab_url, input.status, now, now)
    .run();
  return (await getSong(db, input.id))!;
}

export async function updateSong(
  db: D1Database,
  id: string,
  input: { title: string; notes: string | null; difficulty: number; tab_url: string | null; status: SongStatus }
): Promise<Song | null> {
  const now = Math.floor(Date.now() / 1000);
  const result = await db
    .prepare(
      `UPDATE "song" SET "title" = ?, "notes" = ?, "difficulty" = ?, "tab_url" = ?, "status" = ?, "updated_at" = ?
       WHERE "id" = ?`
    )
    .bind(input.title, input.notes, input.difficulty, input.tab_url, input.status, now, id)
    .run();
  if (!result.meta.changes) return null;
  return getSong(db, id);
}

export async function deleteSong(db: D1Database, id: string): Promise<boolean> {
  const result = await db.prepare(`DELETE FROM "song" WHERE "id" = ?`).bind(id).run();
  return (result.meta.changes ?? 0) > 0;
}
