import fs from 'fs';
import path from 'path';

export default async function globalSetup() {
  const prismaDir = path.resolve(process.cwd(), 'prisma');
  const devDb = path.join(prismaDir, 'dev.db');
  const testDb = path.join(prismaDir, 'test.db');

  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const target = `${testDb}${suffix}`;
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
    }
  }

  if (fs.existsSync(devDb)) {
    fs.copyFileSync(devDb, testDb);
  }
}
