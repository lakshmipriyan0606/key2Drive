import fs from 'fs';
import path from 'path';

export default async function globalTeardown() {
  const testDb = path.resolve(process.cwd(), 'prisma', 'test.db');
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const target = `${testDb}${suffix}`;
    try {
      if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
      }
    } catch {
      // ignore locked file cleanup on Windows
    }
  }
}
