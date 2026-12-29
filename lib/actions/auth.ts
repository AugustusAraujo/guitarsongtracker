"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/cloudflare";

const credentialsSchema = z.object({
  email: z.string().email("E-mail inválido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
});

const firstAdminSchema = credentialsSchema.extend({
  name: z.string().min(1, "Informe seu nome."),
});

export type LoginState = { error?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await getAuth().api.signInEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch {
    return { error: "E-mail ou senha inválidos." };
  }

  redirect("/");
}

export async function createFirstAdminAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const db = getDb();

  const userCount = await db
    .prepare('SELECT COUNT(*) AS "count" FROM "user"')
    .first<{ count: number }>();
  if ((userCount?.count ?? 0) > 0) {
    return { error: "Já existe um usuário administrador. Faça login." };
  }

  const parsed = firstAdminSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await getAuth().api.signUpEmail({
      body: parsed.data,
      headers: await headers(),
    });
    await db
      .prepare('UPDATE "user" SET "role" = ? WHERE "email" = ?')
      .bind("admin", parsed.data.email)
      .run();
  } catch (e) {
    const message = e instanceof Error ? e.message : "Falha ao criar o administrador.";
    return { error: message };
  }

  redirect("/");
}

export async function logoutAction() {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/login");
}
