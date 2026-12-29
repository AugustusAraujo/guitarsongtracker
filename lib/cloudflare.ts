import { getCloudflareContext } from "@opennextjs/cloudflare";

export type Env = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
};

export function getEnv(): Env {
  const { env } = getCloudflareContext();
  return env as unknown as Env;
}

export function getDb(): D1Database {
  return getEnv().DB;
}
