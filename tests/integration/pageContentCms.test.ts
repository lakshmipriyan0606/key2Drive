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
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  sanitizeMapEmbedInput,
} from '@/lib/cms/mapUtils';
import { signAdminToken, SESSION_COOKIE_NAME } from '@/lib/auth';

describe('Dynamic Page Content & Global Brand CMS Integration Suite', () => {
  let adminCookie: string;
  let originalHome: Awaited<ReturnType<typeof getPageContent<'home'>>> | null = null;
  let originalAbout: Awaited<ReturnType<typeof getPageContent<'about'>>> | null = null;
  let originalContact: Awaited<ReturnType<typeof getPageContent<'contact'>>> | null = null;
  let originalGlobal: Awaited<ReturnType<typeof getPageContent<'global'>>> | null = null;

  beforeAll(async () => {
    await ensurePageContentTable();
    originalHome = await getPageContent('home');
    originalAbout = await getPageContent('about');
    originalContact = await getPageContent('contact');
    originalGlobal = await getPageContent('global');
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
    if (originalContact) {
      await updatePageContent('contact', originalContact);
    }
    if (originalGlobal) {
      await updatePageContent('global', originalGlobal);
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

  it('persists dynamic Contact map settings and multiple Admin-added locations cleanly', async () => {
    const putContactRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          pageKey: 'contact',
          content: {
            mapEnabled: true,
            mapHeading: 'Key2Drive Chennai & OMR Locations',
            mapQuery: 'Anna Nagar, Chennai',
            locations: [
              {
                id: 'loc-hq',
                name: 'New Perungalathur HQ',
                address: 'Saai Avenue, Sekar Nagar, New Perungalathur, Chennai - 600063',
                city: 'Chennai, Tamil Nadu',
                phone: '+91 72001 32709',
                hours: '24/7',
                mapQuery: 'New Perungalathur, Chennai',
                directionsUrl: '',
              },
              {
                id: 'loc-omr',
                name: 'OMR Sholinganallur Dispatch Hub',
                address: 'OMR IT Corridor, Sholinganallur, Chennai - 600119',
                city: 'Chennai, Tamil Nadu',
                phone: '+91 72001 32709',
                hours: '24/7',
                mapQuery: '12.9010,80.2279',
                directionsUrl: '',
              },
            ],
          },
        }),
      })
    );
    expect(putContactRes.status).toBe(200);
    const putContactJson = await putContactRes.json();
    expect(putContactJson.success).toBe(true);
    expect(putContactJson.content.locations).toHaveLength(2);
    expect(putContactJson.content.locations[1].name).toBe('OMR Sholinganallur Dispatch Hub');

    const pubContactRes = await publicCmsGET(
      new Request('http://localhost:3000/api/cms/content?page=contact')
    );
    expect(pubContactRes.status).toBe(200);
    const pubContactJson = await pubContactRes.json();
    expect(pubContactJson.content.mapHeading).toBe('Key2Drive Chennai & OMR Locations');
    expect(pubContactJson.content.locations).toHaveLength(2);

    // Map URL helpers safely extract iframe src, reject unsafe schemes, and build fallback URLs
    expect(
      sanitizeMapEmbedInput(
        '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12" width="600"></iframe>'
      )
    ).toBe('https://www.google.com/maps/embed?pb=!1m18!1m12');
    expect(sanitizeMapEmbedInput('javascript:alert(1)')).toBe('');
    expect(buildGoogleMapsEmbedUrl({ mapQuery: 'Tambaram, Chennai' })).toContain(
      'https://maps.google.com/maps?q=Tambaram%2C%20Chennai'
    );
    expect(buildGoogleMapsDirectionsUrl({ mapQuery: 'Tambaram, Chennai' })).toContain(
      'https://www.google.com/maps/search/?api=1&query=Tambaram%2C%20Chennai'
    );
    expect(
      buildGoogleMapsEmbedUrl({
        mapQuery:
          'https://www.google.com/maps/place/Key2Drive+-+Acting+Driver+services+-+Chennai,+Tamilnadu/@12.905399,80.0841896,17z/data=!3m1!4b1!4m6!3m5!1s0x3a52f59bde9a9ae1:0x5a4276cbfa7a26f3!8m2!3d12.905399!4d80.0841896!16s%2Fg%2F11z_67d42c',
      })
    ).toContain('q=12.905399%2C80.0841896');
  });

  it('propagates global brand CMS updates immediately to both /api/cms/content?page=global and page payloads with no-store headers', async () => {
    const putGlobalRes = await adminCmsPUT(
      new Request('http://localhost:3000/api/admin/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          pageKey: 'global',
          content: {
            phoneDisplay: '+91 98400 00001',
            phoneTel: '+919840000001',
          },
        }),
      })
    );
    expect(putGlobalRes.status).toBe(200);
    expect(putGlobalRes.headers.get('cache-control')).toContain('no-store');

    const pubGlobalRes = await publicCmsGET(
      new Request('http://localhost:3000/api/cms/content?page=global')
    );
    expect(pubGlobalRes.status).toBe(200);
    expect(pubGlobalRes.headers.get('cache-control')).toContain('no-store');
    const pubGlobalJson = await pubGlobalRes.json();
    expect(pubGlobalJson.content.phoneDisplay).toBe('+91 98400 00001');

    const pubHomeRes = await publicCmsGET(
      new Request('http://localhost:3000/api/cms/content?page=home')
    );
    const pubHomeJson = await pubHomeRes.json();
    expect(pubHomeJson.global.phoneDisplay).toBe('+91 98400 00001');
  });
});
