import { describe, it, expect, beforeAll } from 'vitest';
import { POST as loginPOST } from '@/app/api/admin/auth/login/route';
import { GET as adminCmsGET, PUT as adminCmsPUT } from '@/app/api/admin/cms/route';
import { GET as adminSeoGET } from '@/app/api/admin/seo/route';
import { PUT as adminSeoPagePUT } from '@/app/api/admin/seo/pages/route';
import { GET as adminServicesGET, POST as adminServicesPOST } from '@/app/api/admin/services/route';
import { GET as adminBlogsGET, POST as adminBlogsPOST } from '@/app/api/admin/blogs/route';
import { GET as adminBookingsGET } from '@/app/api/admin/bookings/route';
import { GET as adminEnquiriesGET } from '@/app/api/admin/enquiries/route';
import { POST as uploadPOST } from '@/app/api/admin/upload/route';
import { PATCH as bookingStatusPATCH } from '@/app/api/admin/bookings/[id]/status/route';
import { POST as bookingNotePOST } from '@/app/api/admin/bookings/[id]/notes/route';
import { PATCH as enquiryPATCH } from '@/app/api/admin/enquiries/[id]/route';
import {
  ensureAdminRoleSetup,
  READONLY_ADMIN_SEED,
  SUPER_ADMIN_SEED,
} from '@/lib/rbac';
import { SESSION_COOKIE_NAME } from '@/lib/auth';

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get('set-cookie') || '';
  const match = setCookie.match(new RegExp(`${SESSION_COOKIE_NAME}=([^;]+)`));
  if (!match) throw new Error('Missing session cookie from login response');
  return `${SESSION_COOKIE_NAME}=${match[1]}`;
}

describe('Two-Role Admin RBAC (SUPER_ADMIN vs ADMIN Operations)', () => {
  let superAdminCookie = '';
  let adminOpsCookie = '';

  beforeAll(async () => {
    await ensureAdminRoleSetup();

    const superRes = await loginPOST(
      new Request('http://localhost:3000/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '127.0.0.101',
        },
        body: JSON.stringify({
          email: SUPER_ADMIN_SEED.email,
          password: SUPER_ADMIN_SEED.defaultPassword,
        }),
      })
    );
    expect(superRes.status).toBe(200);
    const superJson = await superRes.json();
    expect(superJson.user.role).toBe('SUPER_ADMIN');
    expect(superJson.user.permissions.isSuperAdmin).toBe(true);
    expect(superJson.user.permissions.canAccessCms).toBe(true);
    superAdminCookie = extractSessionCookie(superRes);

    const adminRes = await loginPOST(
      new Request('http://localhost:3000/api/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '127.0.0.102',
        },
        body: JSON.stringify({
          email: READONLY_ADMIN_SEED.email,
          password: READONLY_ADMIN_SEED.defaultPassword,
        }),
      })
    );
    expect(adminRes.status).toBe(200);
    const adminJson = await adminRes.json();
    expect(adminJson.user.role).toBe('ADMIN');
    expect(adminJson.user.permissions.isSuperAdmin).toBe(false);
    expect(adminJson.user.permissions.canAccessCms).toBe(false);
    expect(adminJson.user.permissions.canEditOperations).toBe(true);
    adminOpsCookie = extractSessionCookie(adminRes);
  });

  it('allows ADMIN full access to Operations routes (Bookings & Enquiries)', async () => {
    const [bookingsRes, enquiriesRes, bookingStatusRes, bookingNoteRes, enquiryPatchRes] =
      await Promise.all([
        adminBookingsGET(
          new Request('http://localhost:3000/api/admin/bookings', {
            headers: { Cookie: adminOpsCookie },
          })
        ),
        adminEnquiriesGET(
          new Request('http://localhost:3000/api/admin/enquiries', {
            headers: { Cookie: adminOpsCookie },
          })
        ),
        bookingStatusPATCH(
          new Request('http://localhost:3000/api/admin/bookings/nonexistent/status', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
            body: JSON.stringify({ status: 'CONFIRMED' }),
          }),
          { params: Promise.resolve({ id: 'nonexistent' }) }
        ),
        bookingNotePOST(
          new Request('http://localhost:3000/api/admin/bookings/nonexistent/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
            body: JSON.stringify({ content: 'Ops note' }),
          }),
          { params: Promise.resolve({ id: 'nonexistent' }) }
        ),
        enquiryPATCH(
          new Request('http://localhost:3000/api/admin/enquiries/nonexistent', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
            body: JSON.stringify({ isResolved: true }),
          }),
          { params: Promise.resolve({ id: 'nonexistent' }) }
        ),
      ]);

    expect(bookingsRes.status).toBe(200);
    expect(enquiriesRes.status).toBe(200);
    // Passes RBAC & reaches entity lookup (404 rather than 401/403)
    expect(bookingStatusRes.status).toBe(404);
    expect(bookingNoteRes.status).toBe(404);
    expect(enquiryPatchRes.status).toBe(404);
  });

  it('blocks ADMIN with 403 Forbidden across all Website CMS GET, Write, and Upload endpoints', async () => {
    const blockedCmsCalls = [
      adminCmsGET(new Request('http://localhost:3000/api/admin/cms', { headers: { Cookie: adminOpsCookie } })),
      adminCmsPUT(
        new Request('http://localhost:3000/api/admin/cms', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
          body: JSON.stringify({ pageKey: 'home', content: { heroTitleLine1: 'Blocked' } }),
        })
      ),
      adminSeoGET(new Request('http://localhost:3000/api/admin/seo', { headers: { Cookie: adminOpsCookie } })),
      adminSeoPagePUT(
        new Request('http://localhost:3000/api/admin/seo/pages', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
          body: JSON.stringify({ path: '/', metaTitle: 'Blocked' }),
        })
      ),
      adminServicesGET(new Request('http://localhost:3000/api/admin/services', { headers: { Cookie: adminOpsCookie } })),
      adminServicesPOST(
        new Request('http://localhost:3000/api/admin/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
          body: JSON.stringify({ title: 'Blocked Service' }),
        })
      ),
      adminBlogsGET(new Request('http://localhost:3000/api/admin/blogs', { headers: { Cookie: adminOpsCookie } })),
      adminBlogsPOST(
        new Request('http://localhost:3000/api/admin/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: adminOpsCookie },
          body: JSON.stringify({ title: 'Blocked Blog', content: 'Blocked body' }),
        })
      ),
      uploadPOST(
        new Request('http://localhost:3000/api/admin/upload', {
          method: 'POST',
          headers: { Cookie: adminOpsCookie },
          body: new FormData(),
        })
      ),
    ];

    const responses = await Promise.all(blockedCmsCalls);
    for (const res of responses) {
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.requiredRole).toBe('SUPER_ADMIN');
    }
  });

  it('allows SUPER_ADMIN to view and update Website CMS cleanly', async () => {
    const getRes = await adminCmsGET(
      new Request('http://localhost:3000/api/admin/cms', {
        headers: { Cookie: superAdminCookie },
      })
    );
    expect(getRes.status).toBe(200);

    const putRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: superAdminCookie },
        body: JSON.stringify({
          pageKey: 'blogOverview',
          content: { featuredBadge: 'Spotlight Guide' },
        }),
      })
    );
    expect(putRes.status).toBe(200);
    const json = await putRes.json();
    expect(json.content.featuredBadge).toBe('Spotlight Guide');

    const resetRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: superAdminCookie },
        body: JSON.stringify({ pageKey: 'blogOverview', action: 'reset' }),
      })
    );
    expect(resetRes.status).toBe(200);
  });
});
