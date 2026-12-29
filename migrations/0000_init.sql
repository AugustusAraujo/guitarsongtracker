-- Better Auth core schema + admin plugin (SQLite / D1)
CREATE TABLE "user" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "emailVerified" INTEGER NOT NULL DEFAULT 0,
  "image" TEXT,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'readOnly',
  "banned" INTEGER DEFAULT 0,
  "banReason" TEXT,
  "banExpires" INTEGER
);

CREATE TABLE "session" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "user"("id"),
  "token" TEXT NOT NULL UNIQUE,
  "expiresAt" INTEGER NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL,
  "impersonatedBy" TEXT
);

CREATE TABLE "account" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "user"("id"),
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "accessTokenExpiresAt" INTEGER,
  "refreshTokenExpiresAt" INTEGER,
  "scope" TEXT,
  "idToken" TEXT,
  "password" TEXT,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL
);

CREATE TABLE "verification" (
  "id" TEXT PRIMARY KEY,
  "identifier" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "expiresAt" INTEGER NOT NULL,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL
);

CREATE INDEX "account_userId_idx" ON "account"("userId");
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- Songs
CREATE TABLE "song" (
  "id" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "notes" TEXT,
  "difficulty" INTEGER NOT NULL DEFAULT 0 CHECK ("difficulty" BETWEEN 0 AND 4),
  "tab_url" TEXT,
  "status" TEXT NOT NULL DEFAULT 'para_aprender' CHECK (
    "status" IN ('para_aprender', 'aprendendo', 'parcialmente_aprendida', 'aprendida')
  ),
  "created_at" INTEGER NOT NULL,
  "updated_at" INTEGER NOT NULL
);

CREATE INDEX "song_title_idx" ON "song"("title");
CREATE INDEX "song_status_idx" ON "song"("status");
