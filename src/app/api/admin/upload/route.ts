import { NextResponse } from 'next/server';
import { requireSuperAdminSession } from '@/lib/rbac';
import fs from 'fs';
import path from 'path';

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
]);

const VIDEO_EXT_MAP: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'video/ogg': '.ogv',
};

export async function POST(request: Request) {
  try {
    const auth = await requireSuperAdminSession(request);
    if (auth.error) return auth.error;

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No media file uploaded.' }, { status: 400 });
    }

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/') || ALLOWED_VIDEO_TYPES.has(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          success: false,
          error: 'Uploaded file must be a valid image (JPG, PNG, WebP, SVG) or video (MP4, WebM, MOV).',
        },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? 25 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          success: false,
          error: isVideo
            ? 'Video size exceeds 25MB limit. Compress the video or paste an external MP4 URL.'
            : 'Image size exceeds 5MB limit.',
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    try {
      const folder = isVideo ? 'videos' : 'images';
      const uploadDir = path.join(process.cwd(), 'public', folder, 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const defaultExt = isVideo
        ? VIDEO_EXT_MAP[file.type] || '.mp4'
        : file.type === 'image/png'
        ? '.png'
        : file.type === 'image/webp'
        ? '.webp'
        : '.jpg';
      const originalExt = path.extname(file.name) || defaultExt;
      const prefix = isVideo ? 'hero-video' : 'media';
      const safeFilename = `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}${originalExt}`;
      const destination = path.join(uploadDir, safeFilename);

      fs.writeFileSync(destination, buffer);

      return NextResponse.json(
        {
          success: true,
          mediaType: isVideo ? 'video' : 'image',
          url: `/${folder}/uploads/${safeFilename}`,
          message: `${isVideo ? 'Video' : 'Image'} uploaded successfully.`,
        },
        { status: 200 }
      );
    } catch (fsError) {
      console.warn('Filesystem write not permitted, checking serverless fallback:', fsError);
      if (isVideo && file.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Serverless read-only hosting cannot inline videos larger than 4MB. Use a smaller clip or paste a hosted MP4 URL.',
          },
          { status: 400 }
        );
      }

      const mime = file.type || (isVideo ? 'video/mp4' : 'image/jpeg');
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${mime};base64,${base64}`;

      return NextResponse.json(
        {
          success: true,
          mediaType: isVideo ? 'video' : 'image',
          url: dataUrl,
          message: `${isVideo ? 'Video' : 'Image'} processed successfully.`,
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Media upload error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error processing upload.' },
      { status: 500 }
    );
  }
}
