import { describe, expect, it } from "vitest";
import { env } from "cloudflare:workers";
import { createSong, deleteSong, listSongs, updateSong } from "@/lib/songs";
import type { SongStatus } from "@/lib/types";

const db = (env as unknown as { DB: D1Database }).DB;

function makeSong(overrides: Partial<Parameters<typeof createSong>[1]> = {}) {
  const id = crypto.randomUUID();
  const input = {
    id,
    title: "Blackbird — The Beatles",
    notes: null,
    difficulty: 2,
    tab_url: "https://tabs.example.com/blackbird",
    status: "aprendendo" as SongStatus,
    ...overrides,
  };
  return input;
}

describe("songs", () => {
  it("creates, reads, updates and deletes a song", async () => {
    const input = makeSong();
    const song = await createSong(db, input);

    expect(song).toMatchObject({
      id: input.id,
      title: input.title,
      difficulty: 2,
      status: "aprendendo",
      tab_url: input.tab_url,
    });
    expect(song.created_at).toBeGreaterThan(0);

    const updated = await updateSong(db, input.id, {
      title: "Blackbird (revisada)",
      notes: JSON.stringify({ type: "doc", content: [] }),
      difficulty: 3,
      tab_url: null,
      status: "aprendida",
    });
    expect(updated).toMatchObject({
      title: "Blackbird (revisada)",
      difficulty: 3,
      status: "aprendida",
      tab_url: null,
    });
    expect(updated!.updated_at).toBeGreaterThanOrEqual(song.created_at);

    expect(await deleteSong(db, input.id)).toBe(true);
    expect(await deleteSong(db, input.id)).toBe(false);
  });

  it("rejects a missing title", async () => {
    await expect(
      db
        .prepare('INSERT INTO "song" ("id", "created_at", "updated_at") VALUES (?, 0, 0)')
        .bind(crypto.randomUUID())
        .run()
    ).rejects.toThrow();
  });

  it("rejects difficulty out of range", async () => {
    const input = makeSong({ difficulty: 5 });
    await expect(createSong(db, input)).rejects.toThrow();
  });

  it("rejects an invalid status", async () => {
    const input = makeSong({ status: "foo" as SongStatus });
    await expect(createSong(db, input)).rejects.toThrow();
  });

  it("searches by title case-insensitively", async () => {
    const prefix = crypto.randomUUID().slice(0, 8);
    await createSong(db, makeSong({ title: `${prefix} Sweet Child O' Mine` }));
    await createSong(db, makeSong({ title: `${prefix} nada a ver` }));

    const result = await listSongs(db, {
      q: `${prefix} sweet child`,
      page: 1,
      pageSize: 10,
    });
    expect(result.total).toBe(1);
    expect(result.songs[0].title).toContain("Sweet Child");
  });

  it("filters by status and difficulty", async () => {
    const prefix = crypto.randomUUID().slice(0, 8);
    await createSong(db, makeSong({ title: `${prefix} A`, status: "aprendida", difficulty: 4 }));
    await createSong(db, makeSong({ title: `${prefix} B`, status: "para_aprender", difficulty: 0 }));

    const byStatus = await listSongs(db, {
      q: prefix,
      status: "aprendida",
      page: 1,
      pageSize: 10,
    });
    expect(byStatus.total).toBe(1);
    expect(byStatus.songs[0].title).toBe(`${prefix} A`);

    const byDifficulty = await listSongs(db, {
      q: prefix,
      difficulty: 0,
      page: 1,
      pageSize: 10,
    });
    expect(byDifficulty.total).toBe(1);
    expect(byDifficulty.songs[0].title).toBe(`${prefix} B`);
  });

  it("paginates results", async () => {
    const prefix = crypto.randomUUID().slice(0, 8);
    for (let i = 1; i <= 15; i++) {
      await createSong(db, makeSong({ title: `${prefix} Song ${i}` }));
    }

    const page1 = await listSongs(db, { q: prefix, page: 1, pageSize: 12 });
    expect(page1.total).toBe(15);
    expect(page1.totalPages).toBe(2);
    expect(page1.songs).toHaveLength(12);

    const page2 = await listSongs(db, { q: prefix, page: 2, pageSize: 12 });
    expect(page2.songs).toHaveLength(3);

    const pageBeyond = await listSongs(db, { q: prefix, page: 99, pageSize: 12 });
    expect(pageBeyond.page).toBe(2);
    expect(pageBeyond.songs).toHaveLength(3);
  });

  it("orders by updated_at descending", async () => {
    const prefix = crypto.randomUUID().slice(0, 8);
    const first = makeSong({ title: `${prefix} Primeira` });
    const second = makeSong({ title: `${prefix} Segunda` });
    await createSong(db, first);
    await new Promise((r) => setTimeout(r, 1100));
    await createSong(db, second);

    const result = await listSongs(db, { q: prefix, page: 1, pageSize: 10 });
    expect(result.songs.map((s) => s.title)).toEqual([
      `${prefix} Segunda`,
      `${prefix} Primeira`,
    ]);
  });
});
