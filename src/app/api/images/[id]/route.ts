import { NextRequest, NextResponse } from 'next/server';

const UUID_REGEX = /^[a-f0-9-]{36}$/i;

async function getImagesKv() {
  try {
    const cf = await import('cloudflare:workers');
    return cf.env.IMAGES_KV ?? null;
  } catch {
    return null;
  }
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !UUID_REGEX.test(id)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const kv = await getImagesKv();
  if (!kv) {
    return new NextResponse('Storage unavailable', { status: 503 });
  }

  const { value, metadata } = await kv.getWithMetadata<{
    contentType?: string;
  }>(`img:${id}`, 'arrayBuffer');

  if (!value) {
    return new NextResponse('Image not found', { status: 404 });
  }

  const contentType = metadata?.contentType || 'image/jpeg';

  return new NextResponse(value, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
