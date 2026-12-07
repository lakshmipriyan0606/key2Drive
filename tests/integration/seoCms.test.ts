import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { GET as adminSeoGET } from '@/app/api/admin/seo/route';
import { PUT as adminSeoPagePUT } from '@/app/api/admin/seo/pages/route';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { ensureSeoTable, getSeoPageByPath, updateSeoPage } from '@/lib/seo/seoRepository';
import { signAdminToken, SESSION_COOKIE_NAME } from '@/lib/auth';

describe('SEO Focus & Sitemap CMS Integration Suite', () => {
  let adminCookie: string;
  let originalAboutPage: Awaited<ReturnType<typeof getSeoPageByPath>> | null = null;

  beforeAll(async () => {
    await ensureSeoTable();
    originalAboutPage = await getSeoPageByPath('/about');
    const token = signAdminToken({
      uid: 'admin-seo-test',
      em: 'superadmin@key2drive.com',
      nm: 'SEO Super Admin',
      rl: 'SUPER_ADMIN',
      exp: Date.now() + 3600000,
    });
    adminCookie = `${SESSION_COOKIE_NAME}=${token}`;
  });

  afterAll(async () => {
    if (originalAboutPage) {
      await updateSeoPage('/about', {
        label: originalAboutPage.label,
        metaTitle: originalAboutPage.metaTitle,
        metaDescription: originalAboutPage.metaDescription,
        focusKeyword: originalAboutPage.focusKeyword,
        canonicalUrl: originalAboutPage.canonicalUrl,
        ogTitle: originalAboutPage.ogTitle,
        ogDescription: originalAboutPage.ogDescription,
        ogImageUrl: originalAboutPage.ogImageUrl,
        robotsIndex: originalAboutPage.robotsIndex,
        robotsFollow: originalAboutPage.robotsFollow,
        inSitemap: originalAboutPage.inSitemap,
        schemaType: originalAboutPage.schemaType,
      });
    }
  });

  it('rejects unauthenticated requests to /api/admin/seo and /api/admin/seo/pages with 401', async () => {
    const getRes = await adminSeoGET(new Request('http://localhost:3000/api/admin/seo'));
    expect(getRes.status).toBe(401);

    const putRes = await adminSeoPagePUT(
      new Request('http://localhost:3000/api/admin/seo/pages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: '/about', metaTitle: 'Unauthorized' }),
      })
    );
    expect(putRes.status).toBe(401);
  });

  it('returns core pages, service/blog SEO lists, sitemap entries, and robots preview for authenticated admin', async () => {
    const res = await adminSeoGET(
      new Request('http://localhost:3000/api/admin/seo', {
        headers: { Cookie: adminCookie },
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.corePages)).toBe(true);
    expect(json.corePages.length).toBe(8);

    const paths = json.corePages.map((p: any) => p.path);
    expect(paths).toEqual(
      expect.arrayContaining(['/', '/about', '/services', '/blog', '/book', '/contact', '/terms', '/pricing'])
    );
    expect(Array.isArray(json.serviceSeoList)).toBe(true);
    expect(Array.isArray(json.blogSeoList)).toBe(true);
    expect(Array.isArray(json.sitemapEntries)).toBe(true);
    expect(typeof json.robotsPreview).toBe('string');
    expect(json.robotsPreview).toContain('Sitemap: https://www.key2drivers.in/sitemap.xml');
  });

  it('updates core page SEO metadata and toggles sitemap inclusion live', async () => {
    const updateRes = await adminSeoPagePUT(
      new Request('http://localhost:3000/api/admin/seo/pages', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          path: '/about',
          metaTitle: 'Updated About Title | Key2Drive',
          focusKeyword: 'chennai verified acting drivers',
          inSitemap: false,
        }),
      })
    );
    expect(updateRes.status).toBe(200);
    const updatedJson = await updateRes.json();
    expect(updatedJson.success).toBe(true);
    expect(updatedJson.page.metaTitle).toBe('Updated About Title | Key2Drive');
    expect(updatedJson.page.focusKeyword).toBe('chennai verified acting drivers');
    expect(updatedJson.page.inSitemap).toBe(false);

    const mapAfterHide = await sitemap();
    expect(mapAfterHide.some((entry) => entry.url === 'https://www.key2drivers.in/about')).toBe(false);

    // Pricing defaults to noindex / not in sitemap
    expect(mapAfterHide.some((entry) => entry.url === 'https://www.key2drivers.in/pricing')).toBe(false);

    // Every sitemap entry omits deprecated priority / changeFrequency
    for (const entry of mapAfterHide) {
      expect(entry.priority).toBeUndefined();
      expect(entry.changeFrequency).toBeUndefined();
    }

    // Re-enable /about in sitemap and verify restoration
    const restoreRes = await adminSeoPagePUT(
      new Request('http://localhost:3000/api/admin/seo/pages', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          path: '/about',
          inSitemap: true,
        }),
      })
    );
    expect(restoreRes.status).toBe(200);

    const mapAfterRestore = await sitemap();
    expect(mapAfterRestore.some((entry) => entry.url === 'https://www.key2drivers.in/about')).toBe(true);
  });

  it('produces valid robots configuration disallowing admin and api routes', () => {
    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe('https://www.key2drivers.in/sitemap.xml');
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    expect(rules[0].disallow).toEqual(
      expect.arrayContaining(['/admin/', '/api/'])
    );
  });

  it('excludes legacy duplicate service slugs from sitemap and preserves canonical Chennai URLs without duplicates', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);

    expect(urls).not.toContain('https://www.key2drivers.in/services/hourly-driver');
    expect(urls).not.toContain('https://www.key2drivers.in/services/full-day-driver');
    expect(urls).not.toContain('https://www.key2drivers.in/services/airport-transfer');
    expect(urls).not.toContain('https://www.key2drivers.in/services/outstation-driver');

    expect(urls).toEqual(
      expect.arrayContaining([
        'https://www.key2drivers.in',
        'https://www.key2drivers.in/services',
        'https://www.key2drivers.in/services/hourly-driver-chennai',
        'https://www.key2drivers.in/services/full-day-driver-chennai',
        'https://www.key2drivers.in/services/airport-driver-chennai',
        'https://www.key2drivers.in/services/outstation-driver-chennai',
        'https://www.key2drivers.in/services/monthly-driver-chennai',
      ])
    );
  });
});
