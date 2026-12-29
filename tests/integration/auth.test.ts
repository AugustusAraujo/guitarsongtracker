import { describe, expect, it } from "vitest";
import { env } from "cloudflare:workers";
import { createAuth } from "@/lib/auth";

const bindings = env as unknown as {
  DB: D1Database;
};

const auth = createAuth(
  { DB: bindings.DB, BETTER_AUTH_SECRET: "test-secret-not-for-production" },
  { nextCookies: false }
);

async function setAdminRole(email: string) {
  await bindings.DB
    .prepare('UPDATE "user" SET "role" = ? WHERE "email" = ?')
    .bind("admin", email)
    .run();
}

async function cookieFrom(response: Response): Promise<string> {
  const cookies = response.headers.getSetCookie();
  return cookies.map((c) => c.split(";")[0]).join("; ");
}

function headersWithCookie(cookie: string): Headers {
  return new Headers({ cookie });
}

const ADMIN = {
  name: "Gustin",
  email: "admin@example.com",
  password: "password123",
};

const MEMBER = {
  name: "Membro",
  email: "member@example.com",
  password: "password456",
};

describe("auth integration", () => {
  it("signs up the first user, promotes to admin and creates a session", async () => {
    const res = await auth.api.signUpEmail({
      body: ADMIN,
      asResponse: true,
    });
    expect(res.status).toBeLessThan(400);

    await setAdminRole(ADMIN.email);

    const cookie = await cookieFrom(res);
    const session = await auth.api.getSession({
      headers: headersWithCookie(cookie),
    });
    expect(session?.user.email).toBe(ADMIN.email);
    expect(session?.user.role).toBe("admin");
  });

  it("signs in with valid credentials and rejects invalid ones", async () => {
    const res = await auth.api.signInEmail({
      body: { email: ADMIN.email, password: ADMIN.password },
      asResponse: true,
    });
    expect(res.status).toBeLessThan(400);

    const invalid = await auth.api.signInEmail({
      body: { email: ADMIN.email, password: "wrong-password" },
      asResponse: true,
    });
    expect(invalid.status).toBeGreaterThanOrEqual(400);
  });

  it("admin creates a readWrite member who can sign in", async () => {
    const adminRes = await auth.api.signInEmail({
      body: { email: ADMIN.email, password: ADMIN.password },
      asResponse: true,
    });
    const adminCookie = await cookieFrom(adminRes);

    await auth.api.createUser({
      body: { ...MEMBER, role: "readWrite" },
      headers: headersWithCookie(adminCookie),
    });

    const user = await bindings.DB
      .prepare('SELECT "role" FROM "user" WHERE "email" = ?')
      .bind(MEMBER.email)
      .first<{ role: string }>();
    expect(user?.role).toBe("readWrite");

    const memberRes = await auth.api.signInEmail({
      body: { email: MEMBER.email, password: MEMBER.password },
      asResponse: true,
    });
    const memberCookie = await cookieFrom(memberRes);

    const session = await auth.api.getSession({
      headers: headersWithCookie(memberCookie),
    });
    expect(session?.user.email).toBe(MEMBER.email);
    expect(session?.user.role).toBe("readWrite");
  });

  it("non-admin cannot create users", async () => {
    const memberRes = await auth.api.signInEmail({
      body: { email: MEMBER.email, password: MEMBER.password },
      asResponse: true,
    });
    const memberCookie = await cookieFrom(memberRes);

    await expect(
      auth.api.createUser({
        body: {
          name: "Outro",
          email: "outro@example.com",
          password: "password789",
          role: "readOnly",
        },
        headers: headersWithCookie(memberCookie),
      })
    ).rejects.toThrow();
  });

  it("admin changes role and revoking sessions invalidates them", async () => {
    const adminRes = await auth.api.signInEmail({
      body: { email: ADMIN.email, password: ADMIN.password },
      asResponse: true,
    });
    const adminCookie = await cookieFrom(adminRes);

    const memberRes = await auth.api.signInEmail({
      body: { email: MEMBER.email, password: MEMBER.password },
      asResponse: true,
    });
    const memberCookie = await cookieFrom(memberRes);

    const member = await bindings.DB
      .prepare('SELECT "id" FROM "user" WHERE "email" = ?')
      .bind(MEMBER.email)
      .first<{ id: string }>();
    expect(member).not.toBeNull();

    await auth.api.setRole({
      body: { userId: member!.id, role: "readOnly" },
      headers: headersWithCookie(adminCookie),
    });

    const afterRole = await auth.api.getSession({
      headers: headersWithCookie(memberCookie),
    });
    expect(afterRole?.user.role).toBe("readOnly");

    await auth.api.revokeUserSessions({
      body: { userId: member!.id },
      headers: headersWithCookie(adminCookie),
    });

    const afterRevoke = await auth.api.getSession({
      headers: headersWithCookie(memberCookie),
    });
    expect(afterRevoke).toBeNull();
  });
});
