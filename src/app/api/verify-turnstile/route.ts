import { NextRequest, NextResponse } from 'next/server';

const TURNSTILE_VERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function isLoopbackHost(host: string): boolean {
  const clean = host.split(':')[0]?.toLowerCase() ?? '';
  return clean === 'localhost' || clean === '127.0.0.1' || clean === '::1';
}

export async function POST(request: NextRequest) {
  let body: { token?: unknown };
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return NextResponse.json(
      { verified: false, error: 'Invalid verification payload.' },
      { status: 400 }
    );
  }

  const token = body.token;
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const requestHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    '';

  if (!secretKey) {
    // Allow unconfigured Turnstile only for localhost preview when siteKey is also unset.
    if (!siteKey && token === 'localhost-preview-unconfigured' && isLoopbackHost(requestHost)) {
      return NextResponse.json({ verified: true, mode: 'localhost-preview' });
    }
    return NextResponse.json(
      {
        verified: false,
        error:
          'Bot verification is not configured on the server (TURNSTILE_SECRET_KEY missing).',
      },
      { status: 503 }
    );
  }

  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return NextResponse.json(
      { verified: false, error: 'Please complete the security check.' },
      { status: 400 }
    );
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '';

  try {
    const formData = new URLSearchParams({
      secret: secretKey,
      response: token,
      ...(clientIp ? { remoteip: clientIp } : {}),
    });

    const verifyRes = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: formData,
    });

    if (!verifyRes.ok) {
      return NextResponse.json(
        { verified: false, error: 'Security check service unavailable.' },
        { status: 502 }
      );
    }

    const result = (await verifyRes.json()) as {
      success?: boolean;
      hostname?: string;
    };

    const allowedHostsRaw = process.env.TURNSTILE_ALLOWED_HOSTNAMES?.trim();
    const allowedHosts = allowedHostsRaw
      ? new Set(
          allowedHostsRaw
            .split(',')
            .map((h) => h.trim().toLowerCase())
            .filter(Boolean)
        )
      : null;

    if (
      !result.success ||
      (allowedHosts &&
        allowedHosts.size > 0 &&
        (!result.hostname || !allowedHosts.has(result.hostname.toLowerCase())))
    ) {
      return NextResponse.json(
        { verified: false, error: 'Security verification failed. Please retry.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json(
      { verified: false, error: 'Security check timed out. Please try again.' },
      { status: 502 }
    );
  }
}
