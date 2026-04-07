import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const ACCESS_TOKEN_COOKIE = 'access_token';
const DEFAULT_MAX_AGE_SECONDS = 60 * 15;

// GET - получить текущий токен
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

  if (!token) {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  return NextResponse.json({ token });
}

// POST - сохранить токен в cookie
export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as { token?: string; expiresIn?: number };

    if (!payload.token) {
      return NextResponse.json({ error: 'token is required' }, { status: 400 });
    }

    console.log('[Session API] Setting access token cookie', {
      expiresIn: payload.expiresIn ?? DEFAULT_MAX_AGE_SECONDS,
      tokenPreview: payload.token.substring(0, 20) + '...',
    });

    const response = NextResponse.json({ success: true });

    // Сохраняем в HttpOnly cookie
    // sameSite: 'lax' для совместимости с Next.js API routes
    response.cookies.set({
      name: ACCESS_TOKEN_COOKIE,
      value: payload.token,
      maxAge: payload.expiresIn ?? DEFAULT_MAX_AGE_SECONDS,
      path: '/',
      httpOnly: true,
      sameSite: 'lax', // 'lax' вместо 'strict' для работы с API routes
      secure: process.env.NODE_ENV === 'production',
    });

    console.log('[Session API] Cookie set successfully');

    return response;
  } catch (error) {
    console.error('[Session API] Error setting cookie:', error);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

// DELETE - удалить токен из cookie
export async function DELETE() {
  const response = NextResponse.json({ success: true });

  response.cookies.delete(ACCESS_TOKEN_COOKIE);

  return response;
}
