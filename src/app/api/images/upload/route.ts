import { NextRequest, NextResponse } from 'next/server';

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB after client compression
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

async function getImagesKv() {
  try {
    const cf = await import('cloudflare:workers');
    return cf.env.IMAGES_KV ?? null;
  } catch {
    return null;
  }
}

async function verifyFirebaseIdToken(idToken: string): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!apiKey || !idToken || idToken.length > 4096) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(8_000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string }>;
    };
    return data.users?.[0]?.localId ?? null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization') || '';
  const idToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  if (!idToken) {
    return NextResponse.json(
      { error: 'Please sign in before uploading property photos.' },
      { status: 401 }
    );
  }

  const uid = await verifyFirebaseIdToken(idToken);
  if (!uid) {
    return NextResponse.json(
      { error: 'Invalid or expired login session. Please sign in again.' },
      { status: 401 }
    );
  }

  const kv = await getImagesKv();
  if (!kv) {
    return NextResponse.json(
      { error: 'Cloud image storage is not bound on this environment.' },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Invalid upload request.' },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'Missing image file.' },
      { status: 400 }
    );
  }

  const contentType = (file.type || '').toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(contentType)) {
    return NextResponse.json(
      { error: 'Only JPEG, PNG, and WebP images are allowed.' },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: 'Compressed image must be 2 MB or smaller.' },
      { status: 413 }
    );
  }

  const buffer = await file.arrayBuffer();
  const id = crypto.randomUUID();

  await kv.put(`img:${id}`, buffer, {
    metadata: {
      contentType,
      ownerUid: uid,
      uploadedAt: new Date().toISOString(),
    },
  });

  const proto = request.headers.get('x-forwarded-proto') || 'https';
  const host =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    'studentstay.pattarabhishek11.workers.dev';
  const url = `${proto}://${host}/api/images/${id}`;

  return NextResponse.json({ id, url, storageMode: 'cloudflare-kv' });
}
