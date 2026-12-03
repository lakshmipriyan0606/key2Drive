import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { GET as adminCmsGET, PUT as adminCmsPUT } from '@/app/api/admin/cms/route';
import { GET as publicCmsGET } from '@/app/api/cms/content/route';
import { POST as uploadPOST } from '@/app/api/admin/upload/route';
import fs from 'fs';
import path from 'path';
import {
  ensurePageContentTable,
  getPageContent,
  updatePageContent,
} from '@/lib/cms/pageContentRepository';
import { signAdminToken, SESSION_COOKIE_NAME } from '@/lib/auth';

describe('Dynamic Page Content & Global Brand CMS Integration Suite', () => {
  let adminCookie: string;
  let originalHome: Awaited<ReturnType<typeof getPageContent<'home'>>> | null = null;
  let originalAbout: Awaited<ReturnType<typeof getPageContent<'about'>>> | null = null;

  beforeAll(async () => {
    await ensurePageContentTable();
    originalHome = await getPageContent('home');
    originalAbout = await getPageContent('about');
    const token = signAdminToken({
      uid: 'admin-cms-test',
      em: 'superadmin@key2drive.com',
      nm: 'CMS Super Admin',
      rl: 'SUPER_ADMIN',
      exp: Date.now() + 3600000,
    });
    adminCookie = `${SESSION_COOKIE_NAME}=${token}`;
  });

  afterAll(async () => {
    if (originalHome) {
      await updatePageContent('home', originalHome);
    }
    if (originalAbout) {
      await updatePageContent('about', originalAbout);
    }
  });

  it('rejects unauthenticated requests to /api/admin/cms with 401', async () => {
    const getRes = await adminCmsGET(new Request('http://localhost:3000/api/admin/cms'));
    expect(getRes.status).toBe(401);

    const putRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageKey: 'home', content: { heroTitleLine1: 'Hack' } }),
      })
    );
    expect(putRes.status).toBe(401);
  });

  it('returns all 7 CMS sections for authenticated admin and persists updates cleanly', async () => {
    const res = await adminCmsGET(
      new Request('http://localhost:3000/api/admin/cms', {
        headers: { Cookie: adminCookie },
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(Object.keys(json.contents)).toEqual(
      expect.arrayContaining([
        'home',
        'about',
        'servicesOverview',
        'contact',
        'blogOverview',
        'terms',
        'global',
      ])
    );

    // Update Home hero poster image & title
    const putHomeRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          pageKey: 'home',
          content: {
            heroTitleLine1: 'Trusted Personal Car Drivers',
            heroPosterImage: '/images/about-driver-indian.jpg',
            heroShowVideo: false,
          },
        }),
      })
    );
    expect(putHomeRes.status).toBe(200);
    const putHomeJson = await putHomeRes.json();
    expect(putHomeJson.success).toBe(true);
    expect(putHomeJson.content.heroTitleLine1).toBe('Trusted Personal Car Drivers');
    expect(putHomeJson.content.heroPosterImage).toBe('/images/about-driver-indian.jpg');
    expect(putHomeJson.content.heroShowVideo).toBe(false);

    // Verify public endpoint reflects saved changes
    const pubHomeRes = await publicCmsGET(
      new Request('http://localhost:3000/api/cms/content?page=home')
    );
    expect(pubHomeRes.status).toBe(200);
    const pubHomeJson = await pubHomeRes.json();
    expect(pubHomeJson.content.heroTitleLine1).toBe('Trusted Personal Car Drivers');

    // Reset Home back to defaults via API action
    const resetRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          pageKey: 'home',
          action: 'reset',
        }),
      })
    );
    expect(resetRes.status).toBe(200);
    const resetJson = await resetRes.json();
    expect(resetJson.content.heroTitleLine1).toBe('Acting Driver in Chennai');
    expect(resetJson.content.heroShowVideo).toBe(true);
  });

  it('accepts MP4 video upload in /api/admin/upload and rejects unsupported file types', async () => {
    const fdVideo = new FormData();
    const fakeMp4 = new File([Buffer.from('00000018667479706d703432', 'hex')], 'clip.mp4', {
      type: 'video/mp4',
    });
    fdVideo.append('file', fakeMp4);

    const videoRes = await uploadPOST(
      new Request('http://localhost:3000/api/admin/upload', {
        method: 'POST',
        headers: { Cookie: adminCookie },
        body: fdVideo,
      })
    );
    expect(videoRes.status).toBe(200);
    const videoJson = await videoRes.json();
    expect(videoJson.success).toBe(true);
    expect(videoJson.mediaType).toBe('video');
    expect(videoJson.url).toMatch(/^\/videos\/uploads\/hero-video-.*\.mp4$/);

    // Clean up test uploaded file
    const uploadedPath = path.join(process.cwd(), 'public', videoJson.url);
    if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);

    // Reject non-image/non-video file
    const fdBad = new FormData();
    fdBad.append('file', new File(['hello'], 'test.txt', { type: 'text/plain' }));
    const badRes = await uploadPOST(
      new Request('http://localhost:3000/api/admin/upload', {
        method: 'POST',
        headers: { Cookie: adminCookie },
        body: fdBad,
      })
    );
    expect(badRes.status).toBe(400);
  });
});
