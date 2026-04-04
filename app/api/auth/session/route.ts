import { NextRequest, NextResponse } from 'next/server';

const ACCESS_TOKEN_COOKIE = 'access_token';
const DEFAULT_MAX_AGE_SECONDS = 60 * 15;

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as { accessToken?: string; expiresIn?: number };

  if (!payload.accessToken) {
    return NextResponse.json({ error: 'accessToken is required' }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });

  response.cookies.set({
    name: ACCESS_TOKEN_COOKIE,
    value: payload.accessToken,
    maxAge: payload.expiresIn ?? DEFAULT_MAX_AGE_SECONDS,
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ACCESS_TOKEN_COOKIE,
    value: '',
    maxAge: 0,
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  return response;
}
