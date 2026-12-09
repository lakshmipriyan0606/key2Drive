import { NextResponse } from 'next/server';
import prisma, { ensureCloudDbReady } from '@/lib/db';
import { getAdminSession, hashPassword, AdminSessionContext } from '@/lib/auth';

export type AdminAccessRole = 'SUPER_ADMIN' | 'ADMIN' | 'STAFF';

export interface AdminPermissions {
  role: AdminAccessRole;
  canViewAdmin: boolean;
  canAccessCms: boolean;
  canEditCms: boolean;
  canEditOperations: boolean;
  isSuperAdmin: boolean;
}

export const SUPER_ADMIN_SEED = {
  email: 'superadmin@key2drive.com',
  name: 'Key2Drive Super Admin',
  defaultPassword: process.env.SUPER_ADMIN_INITIAL_PASSWORD || 'SuperAdmin@2026!',
  accessRole: 'SUPER_ADMIN' as const,
};

export const READONLY_ADMIN_SEED = {
  email: 'admin@key2drive.com',
  name: 'Key2Drive Administrator',
  defaultPassword: process.env.ADMIN_INITIAL_PASSWORD || 'K2D_SecureInitPass_2026!#',
  accessRole: 'ADMIN' as const,
};

let rbacInitialized = false;

export function normalizeAccessRole(role?: string | null): AdminAccessRole {
  if (role === 'SUPER_ADMIN') return 'SUPER_ADMIN';
  if (role === 'STAFF') return 'STAFF';
  return 'ADMIN';
}

export function isSuperAdminRole(role?: string | null): boolean {
  return role === 'SUPER_ADMIN';
}

export function getPermissionsForRole(role?: string | null): AdminPermissions {
  const normalized = normalizeAccessRole(role);
  const superAdmin = normalized === 'SUPER_ADMIN';
  return {
    role: normalized,
    canViewAdmin: true,
    canAccessCms: superAdmin,
    canEditCms: superAdmin,
    canEditOperations: true,
    isSuperAdmin: superAdmin,
  };
}

export async function ensureAdminRoleSetup(): Promise<void> {
  await ensureCloudDbReady();
  if (rbacInitialized) {
    try {
      const check = await prisma.$queryRawUnsafe<{ name: string }[]>(
        `SELECT name FROM sqlite_master WHERE type='table' AND name='admin_role_profiles'`
      );
      if (check.length > 0) return;
      rbacInitialized = false;
    } catch {
      rbacInitialized = false;
    }
  }

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS admin_role_profiles (
      user_id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      access_role TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    )
  `);

  const now = new Date().toISOString();

  // 1. Ensure Super Admin account exists in users + admin_role_profiles
  let superUser = await prisma.user.findUnique({
    where: { email: SUPER_ADMIN_SEED.email },
  });

  if (!superUser) {
    const pwHash = await hashPassword(SUPER_ADMIN_SEED.defaultPassword);
    superUser = await prisma.user.create({
      data: {
        email: SUPER_ADMIN_SEED.email,
        name: SUPER_ADMIN_SEED.name,
        passwordHash: pwHash,
        role: 'ADMIN',
      },
    });
  }

  await prisma.$executeRawUnsafe(
    `INSERT INTO admin_role_profiles (user_id, email, access_role, label, updated_at)
     VALUES (?, ?, 'SUPER_ADMIN', 'Super Admin (Full CMS & Operations)', ?)
     ON CONFLICT(email) DO UPDATE SET
       user_id = excluded.user_id,
       access_role = 'SUPER_ADMIN',
       label = excluded.label,
       updated_at = excluded.updated_at`,
    superUser.id,
    superUser.email.toLowerCase(),
    now
  );

  // 2. Ensure standard Read-Only Admin profile exists for admin@key2drive.com
  let stdUser = await prisma.user.findUnique({
    where: { email: READONLY_ADMIN_SEED.email },
  });

  if (!stdUser) {
    const pwHash = await hashPassword(READONLY_ADMIN_SEED.defaultPassword);
    stdUser = await prisma.user.create({
      data: {
        email: READONLY_ADMIN_SEED.email,
        name: READONLY_ADMIN_SEED.name,
        passwordHash: pwHash,
        role: 'ADMIN',
      },
    });
  }

  await prisma.$executeRawUnsafe(
    `INSERT OR IGNORE INTO admin_role_profiles (user_id, email, access_role, label, updated_at)
     VALUES (?, ?, 'ADMIN', 'Admin (Read-Only Check)', ?)`,
    stdUser.id,
    stdUser.email.toLowerCase(),
    now
  );

  rbacInitialized = true;
}

export async function resolveAdminAccessRole(
  email: string,
  fallbackDbRole: string = 'ADMIN'
): Promise<AdminAccessRole> {
  try {
    await ensureAdminRoleSetup();
    const rows = await prisma.$queryRawUnsafe<{ access_role: string }[]>(
      `SELECT access_role FROM admin_role_profiles WHERE LOWER(email) = ? LIMIT 1`,
      email.trim().toLowerCase()
    );
    if (rows && rows.length > 0) {
      return normalizeAccessRole(rows[0].access_role);
    }
  } catch (err) {
    console.warn('[RBAC] Role profile lookup fallback:', err);
  }
  return normalizeAccessRole(fallbackDbRole);
}

/**
 * Enforces SUPER_ADMIN permission on all Admin mutation endpoints (POST/PUT/PATCH/DELETE).
 * Returns { session, error: null } when allowed, or { session: null, error: NextResponse(401|403) }.
 */
export async function requireSuperAdminSession(request?: Request): Promise<
  | { session: AdminSessionContext; error: null }
  | { session: null; error: NextResponse }
> {
  const session = await getAdminSession(request);
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (!isSuperAdminRole(session.user.role)) {
    return {
      session: null,
      error: NextResponse.json(
        {
          success: false,
          error: 'Forbidden: Super Admin privileges required for Website CMS.',
          requiredRole: 'SUPER_ADMIN',
          currentRole: session.user.role,
        },
        { status: 403 }
      ),
    };
  }

  return { session, error: null };
}
