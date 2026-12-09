/**
 * Key2Drive Prisma Client Singleton
 * Path: src/lib/db.ts
 *
 * Uses Turso (libSQL) when TURSO_DATABASE_URL / LIBSQL_URL (or a libsql://
 * DATABASE_URL) is configured so all serverless Vercel instances share one
 * persistent database. Falls back to local SQLite for dev & isolated tests.
 */

import fs from "fs";
import path from "path";
import { createClient, type Client } from "@libsql/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";
import { ensureTursoSchemaOnClient } from "./tursoSchema";

export interface TursoConnectionConfig {
  url: string;
  authToken?: string;
}

export function resolveTursoConfig(): TursoConnectionConfig | null {
  const isTestEnv = process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
  if (isTestEnv) return null;

  const explicitUrl =
    process.env.TURSO_DATABASE_URL?.trim() || process.env.LIBSQL_URL?.trim();
  const dbUrl = process.env.DATABASE_URL?.trim();
  const url =
    explicitUrl ||
    (dbUrl && /^(libsql|https?):\/\//i.test(dbUrl) ? dbUrl : undefined);

  if (!url) return null;

  const authToken =
    process.env.TURSO_AUTH_TOKEN?.trim() ||
    process.env.LIBSQL_AUTH_TOKEN?.trim() ||
    undefined;

  return { url, authToken };
}

function initializeLocalDatabaseUrl() {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpDb = "/tmp/dev.db";
    if (!fs.existsSync(tmpDb)) {
      const candidates = [
        path.join(process.cwd(), "prisma", "dev.db"),
        path.join(process.cwd(), "dev.db"),
        path.join(__dirname, "..", "..", "prisma", "dev.db"),
        path.join(__dirname, "..", "prisma", "dev.db"),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          try {
            fs.copyFileSync(candidate, tmpDb);
            break;
          } catch (e) {
            console.error("Failed to copy SQLite database to /tmp:", e);
          }
        }
      }
    }
    if (fs.existsSync(tmpDb)) {
      process.env.DATABASE_URL = `file:${tmpDb}`;
    }
  }
}

const tursoConfig = resolveTursoConfig();
export const isTursoConfigured = Boolean(tursoConfig);

if (!tursoConfig) {
  initializeLocalDatabaseUrl();
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  libsqlClient: Client | undefined;
  tursoBootstrapPromise: Promise<void> | undefined;
};

function createPrismaClientInstance(): {
  prismaClient: PrismaClient;
  libsqlClient?: Client;
} {
  const logConfig: Array<"query" | "warn" | "error"> =
    process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"];

  if (tursoConfig) {
    const client =
      globalForPrisma.libsqlClient ??
      createClient({
        url: tursoConfig.url,
        authToken: tursoConfig.authToken,
      });
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.libsqlClient = client;
    }
    const adapter = new PrismaLibSQL(
      {
        url: tursoConfig.url,
        authToken: tursoConfig.authToken,
      },
      { timestampFormat: "unixepoch-ms" }
    );
    return {
      prismaClient: new PrismaClient({ adapter, log: logConfig }),
      libsqlClient: client,
    };
  }

  return {
    prismaClient: new PrismaClient({ log: logConfig }),
  };
}

const initialized = globalForPrisma.prisma
  ? { prismaClient: globalForPrisma.prisma, libsqlClient: globalForPrisma.libsqlClient }
  : createPrismaClientInstance();

export const prisma = initialized.prismaClient;
const activeLibsqlClient = initialized.libsqlClient;

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Ensures core Prisma tables exist when running against a fresh cloud Turso DB.
 * No-op for local file-based SQLite or after first initialization.
 */
export async function ensureCloudDbReady(): Promise<void> {
  if (!activeLibsqlClient) return;
  if (!globalForPrisma.tursoBootstrapPromise) {
    globalForPrisma.tursoBootstrapPromise = ensureTursoSchemaOnClient(
      activeLibsqlClient
    ).catch((err) => {
      globalForPrisma.tursoBootstrapPromise = undefined;
      console.error("Failed to bootstrap Turso schema:", err);
    });
  }
  await globalForPrisma.tursoBootstrapPromise;
}

export default prisma;
