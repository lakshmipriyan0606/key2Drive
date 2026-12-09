import { describe, it, expect, vi, beforeEach } from 'vitest';
import prisma from '@/lib/db';
import * as authModule from '@/lib/auth';
import { GET as getServices, POST as createService } from '@/app/api/admin/services/route';
import {
  GET as getService,
  PUT as updateService,
  DELETE as deleteService,
} from '@/app/api/admin/services/[id]/route';
import { POST as duplicateService } from '@/app/api/admin/services/[id]/duplicate/route';
import { GET as getPublicService } from '@/app/api/services/[slug]/route';
import { GET as getPublicServices } from '@/app/api/services/route';
import { POST as uploadImage } from '@/app/api/admin/upload/route';
import { ensureSeedDataPopulated } from '@/lib/services/serviceRepository';

describe('Admin Services & Content Management Integration Suite', () => {
  beforeEach(() => {
    vi.spyOn(authModule, 'getAdminSession').mockResolvedValue({
      user: {
        id: 'admin_test_svc',
        email: 'admin@key2drive.com',
        name: 'Master Admin',
        role: 'SUPER_ADMIN',
      },
      sessionId: 'sess_test_svc',
      token: 'tok_test_svc',
      expiresAt: new Date(Date.now() + 86400000),
    });
  });

  it('GET /api/admin/services returns all services with features list and image', async () => {
    const res = await getServices(new Request('http://localhost:3000/api/admin/services'));
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.count).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(data.services)).toBe(true);
    expect(data.services[0]).toHaveProperty('title');
    expect(data.services[0]).toHaveProperty('slug');
    expect(data.services[0]).toHaveProperty('featuresList');
    expect(data.services[0]).toHaveProperty('image');
  });

  it('POST /api/admin/upload processes uploaded image and returns url', async () => {
    const dummyImageContent = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]); // PNG header
    const blob = new Blob([dummyImageContent], { type: 'image/png' });
    const formData = new FormData();
    formData.append('file', blob, 'test-car.png');

    const req = new Request('http://localhost:3000/api/admin/upload', {
      method: 'POST',
      body: formData,
    });

    const res = await uploadImage(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(typeof data.url).toBe('string');
    expect(data.url.length).toBeGreaterThan(0);
  });

  it('POST /api/admin/services creates a new service with custom image and reflects in database', async () => {
    const uniqueSlug = `test-luxury-driver-${Date.now()}`;
    const customImageUrl = 'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=800';

    const payload = {
      title: 'Luxury Car Chauffeur',
      slug: uniqueSlug,
      tagline: 'Mercedes, BMW, Audi & EV specialists',
      description: 'White-glove luxury chauffeur service for VIPs, weddings, and executive board meetings.',
      image: customImageUrl,
      features: ['Suited & polished chauffeurs', 'Automatic & EV competence', 'Strict discretion guaranteed'],
      basePrice: 500,
      priceUnit: 'per hour',
      isActive: true,
    };

    const req = new Request('http://localhost:3000/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const res = await createService(req);
    expect(res.status).toBe(201);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.service.title).toBe('Luxury Car Chauffeur');
    expect(data.service.slug).toBe(uniqueSlug);
    expect(data.service.image).toBe(customImageUrl);

    const createdId = data.service.id;

    // Verify GET /api/admin/services/[id] returns image and featuresList
    const getReq = new Request(`http://localhost:3000/api/admin/services/${createdId}`);
    const getRes = await getService(getReq, {
      params: Promise.resolve({ id: createdId }),
    });
    expect(getRes.status).toBe(200);
    const getData = await getRes.json();
    expect(getData.service.title).toBe('Luxury Car Chauffeur');
    expect(getData.service.image).toBe(customImageUrl);
    expect(getData.service.featuresList).toContain('Suited & polished chauffeurs');

    // Verify PUT /api/admin/services/[id] updates image, content and name
    const updatedImageUrl = 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800';
    const updateReq = new Request(`http://localhost:3000/api/admin/services/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'VIP Executive Chauffeur',
        tagline: 'Premium Mercedes & BMW specialists',
        image: updatedImageUrl,
        basePrice: 650,
      }),
    });
    const updateRes = await updateService(updateReq, {
      params: Promise.resolve({ id: createdId }),
    });
    expect(updateRes.status).toBe(200);
    const updateData = await updateRes.json();
    expect(updateData.service.title).toBe('VIP Executive Chauffeur');
    expect(updateData.service.image).toBe(updatedImageUrl);
    expect(updateData.service.basePrice).toBe(650);

    // Verify DELETE /api/admin/services/[id]
    const delReq = new Request(`http://localhost:3000/api/admin/services/${createdId}`, {
      method: 'DELETE',
    });
    const delRes = await deleteService(delReq, {
      params: Promise.resolve({ id: createdId }),
    });
    expect(delRes.status).toBe(200);
    const delData = await delRes.json();
    expect(delData.success).toBe(true);
    expect(delData.deleted).toBe(true);

    // Ensure it no longer exists
    const checkDeleted = await prisma.service.findUnique({
      where: { id: createdId },
    });
    expect(checkDeleted).toBeNull();
  });

  it('handles service duplication, draft preview, and public slug lookup lifecycle', async () => {
    // 1. Create a service with hero, features, FAQs, and SEO
    const origSlug = `test-dynamic-flow-${Date.now()}`;
    const createReq = new Request('http://localhost:3000/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Original Dynamic Service',
        slug: origSlug,
        tagline: 'Dynamic testing service',
        status: 'PUBLISHED',
        category: 'CITY_HOURLY',
        hero: {
          heading: 'Original Hero Heading',
          description: 'Original Hero Description',
        },
        features: [
          { title: 'Feature Alpha', description: 'Alpha feature details', displayOrder: 1 },
        ],
        faqs: [
          { question: 'What is this?', answer: 'This is a test FAQ', displayOrder: 1 },
        ],
        seo: {
          metaTitle: 'Original Dynamic SEO Title',
          metaDescription: 'Original Dynamic SEO Description',
        },
      }),
    });

    const createRes = await createService(createReq);
    expect(createRes.status).toBe(201);
    const createData = await createRes.json();
    const origId = createData.service.id;

    // 2. Fetch public endpoint for the published service
    const pubReq = new Request(`http://localhost:3000/api/services/${origSlug}`);
    const pubRes = await getPublicService(pubReq, {
      params: Promise.resolve({ slug: origSlug }),
    });
    expect(pubRes.status).toBe(200);
    const pubData = await pubRes.json();
    expect(pubData.success).toBe(true);
    expect(pubData.service.title).toBe('Original Dynamic Service');
    expect(pubData.service.hero?.heading).toBe('Original Hero Heading');
    expect(pubData.service.featuresList?.length).toBe(1);
    expect(pubData.service.faqs?.length).toBe(1);

    // 3. Duplicate the service
    const dupReq = new Request(`http://localhost:3000/api/admin/services/${origId}/duplicate`, {
      method: 'POST',
    });
    const dupRes = await duplicateService(dupReq, {
      params: Promise.resolve({ id: origId }),
    });
    expect(dupRes.status).toBe(201);
    const dupData = await dupRes.json();
    expect(dupData.success).toBe(true);
    expect(dupData.service.status).toBe('DRAFT');
    expect(dupData.service.title).toContain('Copy');
    const dupId = dupData.service.id;
    const dupSlug = dupData.service.slug;

    // 4. Draft service should NOT be visible on public endpoint without preview=true
    const nonAuthPubReq = new Request(`http://localhost:3000/api/services/${dupSlug}`);
    const nonAuthPubRes = await getPublicService(nonAuthPubReq, {
      params: Promise.resolve({ slug: dupSlug }),
    });
    expect(nonAuthPubRes.status).toBe(404);

    // 4b. Draft service with preview=true but unauthenticated should also return 404
    vi.spyOn(authModule, 'getAdminSession').mockResolvedValueOnce(null as any);
    const unauthPreviewReq = new Request(`http://localhost:3000/api/services/${dupSlug}?preview=true`);
    const unauthPreviewRes = await getPublicService(unauthPreviewReq, {
      params: Promise.resolve({ slug: dupSlug }),
    });
    expect(unauthPreviewRes.status).toBe(404);

    // 5. Draft service IS visible with preview=true for an authenticated admin
    vi.spyOn(authModule, 'getAdminSession').mockResolvedValue({
      user: { id: 'admin_test_svc', email: 'superadmin@key2drive.com', name: 'Master Admin', role: 'SUPER_ADMIN' },
      sessionId: 'sess_test_svc',
      token: 'tok_test_svc',
      expiresAt: new Date(Date.now() + 86400000),
    });
    const previewReq = new Request(`http://localhost:3000/api/services/${dupSlug}?preview=true`);
    const previewRes = await getPublicService(previewReq, {
      params: Promise.resolve({ slug: dupSlug }),
    });
    expect(previewRes.status).toBe(200);
    const previewData = await previewRes.json();
    expect(previewData.service.title).toContain('Copy');

    // Clean up created test services
    const delOrigRes = await deleteService(new Request(`http://localhost:3000/api/admin/services/${origId}`, { method: 'DELETE' }), {
      params: Promise.resolve({ id: origId }),
    });
    expect(delOrigRes.status).toBe(200);

    await deleteService(new Request(`http://localhost:3000/api/admin/services/${dupId}`, { method: 'DELETE' }), {
      params: Promise.resolve({ id: dupId }),
    });

    // Deleted service must stay deleted from public & admin endpoints
    const afterPubRes = await getPublicService(new Request(`http://localhost:3000/api/services/${origSlug}`), {
      params: Promise.resolve({ slug: origSlug }),
    });
    expect(afterPubRes.status).toBe(404);

    const afterListRes = await getPublicServices(new Request('http://localhost:3000/api/services'));
    const afterListJson = await afterListRes.json();
    expect(afterListJson.services.some((s: any) => s.slug === origSlug)).toBe(false);
  });

  it('does not re-seed a deleted core service once service_meta seeded_v1 is recorded', async () => {
    await ensureSeedDataPopulated();
    const target = await prisma.service.findUnique({ where: { slug: 'monthly-driver-chennai' } });
    expect(target).not.toBeNull();

    const getOrigRes = await getService(
      new Request(`http://localhost:3000/api/admin/services/${target!.id}`),
      { params: Promise.resolve({ id: target!.id }) }
    );
    const origPayload = await getOrigRes.json();

    try {
      const delRes = await deleteService(
        new Request(`http://localhost:3000/api/admin/services/${target!.id}`, { method: 'DELETE' }),
        { params: Promise.resolve({ id: target!.id }) }
      );
      expect(delRes.status).toBe(200);

      // Running ensureSeedDataPopulated / getServices must NOT bring back the deleted service
      await ensureSeedDataPopulated();
      const afterRes = await getServices(new Request('http://localhost:3000/api/admin/services'));
      const afterJson = await afterRes.json();
      expect(afterJson.services.some((s: any) => s.slug === 'monthly-driver-chennai')).toBe(false);
    } finally {
      // Restore monthly-driver-chennai in test.db for downstream sitemap integration tests
      if (origPayload?.service) {
        const s = origPayload.service;
        await createService(
          new Request('http://localhost:3000/api/admin/services', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: s.title,
              slug: s.slug,
              category: s.category,
              shortDescription: s.shortDescription,
              fullDescription: s.fullDescription,
              status: s.status,
              isFeatured: s.isFeatured,
              sortOrder: s.sortOrder,
              imageUrl: s.imageUrl,
              hero: s.hero,
              seo: s.seo,
              cta: s.cta,
              coverage: s.coverage,
              featuresList: s.featuresList,
              faqs: s.faqs,
            }),
          })
        );
      }
    }
  });
});
