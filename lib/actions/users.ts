"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuth, ROLES, type Role } from "@/lib/auth";
import { requireAdmin } from "@/lib/session";

const createUserSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome."),
  email: z.string().email("E-mail inválido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
  role: z.enum(ROLES),
});

export type UsersState = { error?: string; success?: string };

export async function createUserAction(
  _prev: UsersState,
  formData: FormData
): Promise<UsersState> {
  await requireAdmin();

  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await getAuth().api.createUser({
      body: parsed.data,
      headers: await headers(),
    });
  } catch (e) {
    const message =
      e instanceof Error && e.message
        ? e.message
        : "Falha ao criar o usuário.";
    return { error: message };
  }

  revalidatePath("/admin/users");
  return { success: `Usuário ${parsed.data.email} criado com permissão ${parsed.data.role}.` };
}

export async function setUserRoleAction(
  _prev: UsersState,
  formData: FormData
): Promise<UsersState> {
  await requireAdmin();

  const userId = formData.get("userId");
  const role = formData.get("role");
  if (typeof userId !== "string" || typeof role !== "string" || !(ROLES as readonly string[]).includes(role)) {
    return { error: "Dados inválidos." };
  }

  try {
    await getAuth().api.setRole({
      body: { userId, role: role as Role },
      headers: await headers(),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Falha ao alterar a permissão.";
    return { error: message };
  }

  revalidatePath("/admin/users");
  return { success: "Permissão atualizada." };
}

export async function revokeUserSessionsAction(
  _prev: UsersState,
  formData: FormData
): Promise<UsersState> {
  await requireAdmin();

  const userId = formData.get("userId");
  if (typeof userId !== "string") {
    return { error: "Dados inválidos." };
  }

  try {
    await getAuth().api.revokeUserSessions({
      body: { userId },
      headers: await headers(),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Falha ao revogar as sessões.";
    return { error: message };
  }

  revalidatePath("/admin/users");
  return { success: "Sessões revogadas. O usuário precisará fazer login novamente." };
}
