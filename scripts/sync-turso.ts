/**
 * Syncs schema & data from local prisma/dev.db into a Turso (libSQL) database.
 *
 * Usage:
 *   TURSO_DATABASE_URL="libsql://..." TURSO_AUTH_TOKEN="..." npm run db:turso-sync
 */

import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@libsql/client";

if (fs.existsSync(path.join(process.cwd(), ".env")) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(path.join(process.cwd(), ".env"));
}

function addIfNotExists(sql: string): string {
  return sql
    .replace(/^CREATE TABLE\s+/i, "CREATE TABLE IF NOT EXISTS ")
    .replace(/^CREATE UNIQUE INDEX\s+/i, "CREATE UNIQUE INDEX IF NOT EXISTS ")
    .replace(/^CREATE INDEX\s+/i, "CREATE INDEX IF NOT EXISTS ");
}

async function main() {
  const url =
    process.env.TURSO_DATABASE_URL?.trim() || process.env.LIBSQL_URL?.trim();
  const authToken =
    process.env.TURSO_AUTH_TOKEN?.trim() || process.env.LIBSQL_AUTH_TOKEN?.trim();

  if (!url) {
    console.error("Missing TURSO_DATABASE_URL (or LIBSQL_URL) in environment.");
    process.exit(1);
  }

  const overwriteCms = process.argv.includes("--overwrite");
  const localDbPath = path.join(process.cwd(), "prisma", "dev.db");
  const localDb = new DatabaseSync(localDbPath, { readOnly: true });
  const turso = createClient({ url, authToken });

  console.log(`Syncing ${localDbPath} -> ${url} (overwrite=${overwriteCms})...`);

  const TABLE_PRIORITY: Record<string, number> = {
    users: 1,
    admin_role_profiles: 2,
    sessions: 3,
    services: 4,
    service_heroes: 5,
    service_features: 6,
    service_benefits: 7,
    service_content_sections: 8,
    service_coverages: 9,
    service_faqs: 10,
    service_seos: 11,
    service_ctas: 12,
    related_services: 13,
    tariffs: 14,
    service_meta: 15,
    bookings: 16,
    booking_status_histories: 17,
    enquiries: 18,
    admin_notes: 19,
  };

  const tables = (
    localDb
      .prepare(
        `SELECT name, sql FROM sqlite_master
         WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL
         ORDER BY name`
      )
      .all() as Array<{ name: string; sql: string }>
  ).sort(
    (a, b) => (TABLE_PRIORITY[a.name] ?? 50) - (TABLE_PRIORITY[b.name] ?? 50)
  );

  for (const t of tables) {
    await turso.execute(addIfNotExists(t.sql));
  }

  const indexes = localDb
    .prepare(
      `SELECT name, sql FROM sqlite_master
       WHERE type = 'index' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL`
    )
    .all() as Array<{ name: string; sql: string }>;

  for (const idx of indexes) {
    await turso.execute(addIfNotExists(idx.sql));
  }

  for (const t of tables) {
    const cols = (
      localDb.prepare(`PRAGMA table_info("${t.name}")`).all() as Array<{
        name: string;
      }>
    ).map((c) => c.name);

    const rows = localDb
      .prepare(`SELECT ${cols.map((c) => `"${c}"`).join(",")} FROM "${t.name}"`)
      .all() as Array<Record<string, unknown>>;

    if (rows.length === 0) {
      console.log(`- ${t.name}: 0 rows (skipped)`);
      continue;
    }

    const mode = overwriteCms ? "INSERT OR REPLACE" : "INSERT OR IGNORE";
    const sql = `${mode} INTO "${t.name}" (${cols
      .map((c) => `"${c}"`)
      .join(",")}) VALUES (${cols.map(() => "?").join(",")})`;

    const statements = rows.map((row) => ({
      sql,
      args: cols.map((c) => {
        const val = row[c];
        return val === undefined ? null : (val as string | number | bigint | null | Uint8Array);
      }),
    }));

    const CHUNK = 100;
    for (let i = 0; i < statements.length; i += CHUNK) {
      await turso.batch(statements.slice(i, i + CHUNK), "write");
    }
    console.log(`- ${t.name}: synced ${rows.length} row(s)`);
  }

  localDb.close();
  turso.close();
  console.log("Turso sync completed successfully.");
}

main().catch((err) => {
  console.error("Turso sync failed:", err);
  process.exit(1);
});
