import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { GET as publicBlogsGET } from '@/app/api/blogs/route';
import { GET as publicBlogSlugGET } from '@/app/api/blogs/[slug]/route';
import { GET as adminBlogsGET, POST as adminBlogsPOST } from '@/app/api/admin/blogs/route';
import {
  GET as adminBlogByIdGET,
  PUT as adminBlogByIdPUT,
  DELETE as adminBlogByIdDELETE,
} from '@/app/api/admin/blogs/[id]/route';
import { ensureBlogTable } from '@/lib/blogs/blogRepository';
import { signAdminToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import prisma from '@/lib/db';

describe('Blogs CMS & Public Blog API Integration Suite', () => {
  let adminCookie: string;
  let createdBlogId = '';
  let createdSlug = '';

  beforeAll(async () => {
    await ensureBlogTable();
    const token = signAdminToken({
      uid: 'admin-blog-test',
      em: 'superadmin@key2drive.com',
      nm: 'Blog Super Admin',
      rl: 'SUPER_ADMIN',
      exp: Date.now() + 3600000,
    });
    adminCookie = `${SESSION_COOKIE_NAME}=${token}`;
  });

  afterAll(async () => {
    if (createdBlogId) {
      await prisma.$executeRawUnsafe(`DELETE FROM blog_posts WHERE id = ?`, createdBlogId).catch(() => {});
    }
  });

  it('GET /api/admin/blogs rejects unauthenticated requests with 401', async () => {
    const res = await adminBlogsGET(new Request('http://localhost:3000/api/admin/blogs'));
    expect(res.status).toBe(401);
  });

  it('creates a draft blog post, hides it from public API, then publishes and updates it cleanly', async () => {
    const uniqueSuffix = Date.now().toString(36);
    const createReq = new Request('http://localhost:3000/api/admin/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        title: `Chennai Monsoon Driving Safety ${uniqueSuffix}`,
        excerpt: 'Stay safe during heavy Chennai rains with a steady acting driver.',
        content: '## Rain Safety Tips\n\nKeep extra braking distance on OMR and GST Road.',
        category: 'Safety & Verification',
        tags: ['Chennai', 'Rain Driving'],
        status: 'DRAFT',
      }),
    });

    const createRes = await adminBlogsPOST(createReq);
    expect(createRes.status).toBe(201);
    const createJson = await createRes.json();
    expect(createJson.success).toBe(true);
    expect(createJson.post.status).toBe('DRAFT');
    createdBlogId = createJson.post.id;
    createdSlug = createJson.post.slug;

    // Draft must NOT be exposed on public /api/blogs or /api/blogs/[slug]
    const pubListRes1 = await publicBlogsGET(new Request('http://localhost:3000/api/blogs'));
    const pubList1 = await pubListRes1.json();
    expect(pubList1.posts.some((p: any) => p.id === createdBlogId)).toBe(false);

    const pubSlugRes1 = await publicBlogSlugGET(
      new Request(`http://localhost:3000/api/blogs/${createdSlug}`),
      { params: Promise.resolve({ slug: createdSlug }) }
    );
    expect(pubSlugRes1.status).toBe(404);

    // Publish via PUT
    const updateRes = await adminBlogByIdPUT(
      new Request(`http://localhost:3000/api/admin/blogs/${createdBlogId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({
          status: 'PUBLISHED',
          metaTitle: 'Monsoon Safety Guide | Key2Drive',
        }),
      }),
      { params: Promise.resolve({ id: createdBlogId }) }
    );
    expect(updateRes.status).toBe(200);
    const updatedJson = await updateRes.json();
    expect(updatedJson.post.status).toBe('PUBLISHED');
    expect(updatedJson.post.metaTitle).toBe('Monsoon Safety Guide | Key2Drive');

    // Now visible publicly
    const pubSlugRes2 = await publicBlogSlugGET(
      new Request(`http://localhost:3000/api/blogs/${createdSlug}`),
      { params: Promise.resolve({ slug: createdSlug }) }
    );
    expect(pubSlugRes2.status).toBe(200);
    const pubSlugJson2 = await pubSlugRes2.json();
    expect(pubSlugJson2.post.title).toContain('Chennai Monsoon Driving Safety');

    // Admin GET by ID works
    const getByIdRes = await adminBlogByIdGET(
      new Request(`http://localhost:3000/api/admin/blogs/${createdBlogId}`, {
        headers: { Cookie: adminCookie },
      }),
      { params: Promise.resolve({ id: createdBlogId }) }
    );
    expect(getByIdRes.status).toBe(200);

    // Delete via DELETE
    const delRes = await adminBlogByIdDELETE(
      new Request(`http://localhost:3000/api/admin/blogs/${createdBlogId}`, {
        method: 'DELETE',
        headers: { Cookie: adminCookie },
      }),
      { params: Promise.resolve({ id: createdBlogId }) }
    );
    expect(delRes.status).toBe(200);

    // Verify deleted blog stays gone from public list, slug endpoint, and admin list
    const pubListResAfter = await publicBlogsGET(new Request('http://localhost:3000/api/blogs'));
    const pubListAfter = await pubListResAfter.json();
    expect(pubListAfter.posts.some((p: any) => p.id === createdBlogId)).toBe(false);

    const pubSlugResAfter = await publicBlogSlugGET(
      new Request(`http://localhost:3000/api/blogs/${createdSlug}`),
      { params: Promise.resolve({ slug: createdSlug }) }
    );
    expect(pubSlugResAfter.status).toBe(404);

    const adminListAfterRes = await adminBlogsGET(
      new Request('http://localhost:3000/api/admin/blogs', {
        headers: { Cookie: adminCookie },
      })
    );
    const adminListAfter = await adminListAfterRes.json();
    expect(adminListAfter.posts.some((p: any) => p.id === createdBlogId)).toBe(false);

    createdBlogId = '';
  });
});
