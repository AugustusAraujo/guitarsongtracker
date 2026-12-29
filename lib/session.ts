import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, type Role } from "./auth";

export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}

export type AppSession = NonNullable<Awaited<ReturnType<typeof getSession>>>;

export async function requireUser(): Promise<AppSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export function canWrite(session: AppSession): boolean {
  return session.user.role === "admin" || session.user.role === "readWrite";
}

export async function requireWritable(): Promise<AppSession> {
  const session = await requireUser();
  if (!canWrite(session)) throw new Error("Você não tem permissão de escrita.");
  return session;
}

export async function requireAdmin(): Promise<AppSession> {
  const session = await requireUser();
  if (session.user.role !== "admin") throw new Error("Acesso restrito a administradores.");
  return session;
}

export function roleOf(session: AppSession): Role {
  const role = session.user.role;
  if (role === "admin" || role === "readWrite" || role === "readOnly") return role;
  return "readOnly";
}
