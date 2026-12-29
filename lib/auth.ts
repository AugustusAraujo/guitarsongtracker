import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";
import { getEnv, type Env } from "./cloudflare";

export const ROLES = ["admin", "readWrite", "readOnly"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador",
  readWrite: "Leitura e escrita",
  readOnly: "Somente leitura",
};

export const ac = createAccessControl({
  ...defaultStatements,
  song: ["read", "write"],
});

export const adminRole = ac.newRole({
  ...adminAc.statements,
  song: ["read", "write"],
});

export const readWriteRole = ac.newRole({
  song: ["read", "write"],
});

export const readOnlyRole = ac.newRole({
  song: ["read"],
});

export const roles = {
  admin: adminRole,
  readWrite: readWriteRole,
  readOnly: readOnlyRole,
};

export function createAuth(
  env: Pick<Env, "DB" | "BETTER_AUTH_SECRET" | "BETTER_AUTH_URL">,
  opts: { nextCookies?: boolean } = {}
) {
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.BETTER_AUTH_URL ? [env.BETTER_AUTH_URL] : undefined,
    emailAndPassword: {
      enabled: true,
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
      database: {
        validateSchema: false,
      },
    },
    plugins: [
      admin({
        ac,
        roles,
        defaultRole: "readOnly",
        adminRoles: ["admin"],
      }),
      ...(opts.nextCookies === false ? [] : [nextCookies()]),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let cached: Auth | undefined;

export function getAuth(): Auth {
  if (!cached) {
    cached = createAuth(getEnv());
  }
  return cached;
}
