import { describe, it, expect, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';
import { PrismaLibSQL } from '@prisma/adapter-libsql';
import { PrismaClient } from '@prisma/client';
import { ensureTursoSchemaOnClient } from '@/lib/tursoSchema';

describe('Turso / libSQL Adapter & Schema Bootstrap Suite', () => {
  const tempDbPath = path.join(os.tmpdir(), `k2d-turso-adapter-${process.pid}.db`);

  afterAll(() => {
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      const target = `${tempDbPath}${suffix}`;
      if (fs.existsSync(target)) {
        try {
          fs.rmSync(target, { force: true });
        } catch {
          // Ignore transient Windows file handle release delay
        }
      }
    }
  });

  it('bootstraps Prisma schema via ensureTursoSchemaOnClient and runs CRUD + raw SQL via PrismaLibSQL', async () => {
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      const target = `${tempDbPath}${suffix}`;
      if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
      }
    }

    const dbUrl = pathToFileURL(tempDbPath).toString();
    const client = createClient({ url: dbUrl });

    await ensureTursoSchemaOnClient(client);
    // Calling a second time is idempotent
    await ensureTursoSchemaOnClient(client);

    const adapter = new PrismaLibSQL(
      { url: dbUrl },
      { timestampFormat: 'unixepoch-ms' }
    );
    const tursoPrisma = new PrismaClient({ adapter });

    try {
      const created = await tursoPrisma.service.create({
        data: {
          slug: 'turso-verify-driver',
          title: 'Turso Verified Driver',
          category: 'Hourly & Daily',
          status: 'PUBLISHED',
          isActive: true,
        },
      });
      expect(created.slug).toBe('turso-verify-driver');

      const fetched = await tursoPrisma.service.findUnique({
        where: { slug: 'turso-verify-driver' },
      });
      expect(fetched?.title).toBe('Turso Verified Driver');

      await tursoPrisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS site_page_contents (
          page_key TEXT PRIMARY KEY,
          content_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);
      await tursoPrisma.$executeRawUnsafe(
        `INSERT INTO site_page_contents (page_key, content_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(page_key) DO UPDATE SET
           content_json = excluded.content_json,
           updated_at = excluded.updated_at`,
        'home',
        JSON.stringify({ heroTitleLine1: 'Acting Driver' }),
        new Date().toISOString()
      );

      const rows = await tursoPrisma.$queryRawUnsafe<Array<{ content_json: string }>>(
        `SELECT content_json FROM site_page_contents WHERE page_key = ? LIMIT 1`,
        'home'
      );
      expect(JSON.parse(rows[0].content_json).heroTitleLine1).toBe('Acting Driver');
    } finally {
      await tursoPrisma.$disconnect();
      client.close();
    }
  });
});
