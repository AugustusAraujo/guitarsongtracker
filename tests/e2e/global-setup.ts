import { rm } from "node:fs/promises";

export default async function globalSetup() {
  await rm(".wrangler/state", { recursive: true, force: true });
}
