export const DIFFICULTIES = [
  "Iniciante",
  "Fácil",
  "Médio",
  "Difícil",
  "Avançado",
] as const;

export const SONG_STATUSES = [
  "para_aprender",
  "aprendendo",
  "parcialmente_aprendida",
  "aprendida",
] as const;

export type SongStatus = (typeof SONG_STATUSES)[number];

export const STATUS_LABELS: Record<SongStatus, string> = {
  para_aprender: "Para aprender",
  aprendendo: "Aprendendo",
  parcialmente_aprendida: "Parcialmente aprendida",
  aprendida: "Aprendida",
};

export type Song = {
  id: string;
  title: string;
  notes: string | null;
  difficulty: number;
  tab_url: string | null;
  status: SongStatus;
  created_at: number;
  updated_at: number;
};

export type SongInput = {
  title: string;
  notes: string | null;
  difficulty: number;
  tab_url: string | null;
  status: SongStatus;
};

export const PAGE_SIZE = 12;
