import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const AUTH_SERVICE_URL = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:8003';
const API_TIMEOUT = parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000', 10);

/**
 * Proxy route для проксирования запросов к auth-service с токеном из HttpOnly cookie
 * 
 * Решает проблему: client-side код не может читать HttpOnly cookies,
 * поэтому все API запросы проходят через этот proxy, который:
 * 1. Читает токен из server-side cookies
 * 2. Добавляет Authorization header
 * 3. Проксирует запрос к auth-service
 */

async function proxyRequest(
  request: NextRequest,
  path: string[],
  method: string,
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;

  console.log('[API Proxy]', method, path.join('/'), {
    hasToken: !!token,
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'none',
  });

  if (!token) {
    console.error('[API Proxy] No token found in cookies');
    return NextResponse.json(
      { detail: 'Not authenticated' },
      { status: 401 }
    );
  }

  // Построить URL
  const url = `${AUTH_SERVICE_URL}/api/v1/auth/${path.join('/')}`;
  const searchParams = request.nextUrl.searchParams.toString();
  const fullUrl = searchParams ? `${url}?${searchParams}` : url;

  console.log('[API Proxy] Proxying to:', fullUrl);

  // Получить body для POST/PUT/PATCH
  let body: string | undefined;
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    try {
      const jsonBody = await request.json();
      body = JSON.stringify(jsonBody);
    } catch (error) {
      // Нет body или невалидный JSON
      console.log('[API Proxy] No body or invalid JSON');
    }
  }

  // Создать AbortController для таймаута
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  try {
    const response = await fetch(fullUrl, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body,
      signal: controller.signal,
    });

    console.log('[API Proxy] Response status:', response.status);

    // Получить response body
    const responseText = await response.text();
    let responseData;
    
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (error) {
      console.error('[API Proxy] Failed to parse response JSON:', error);
      responseData = { detail: responseText || 'Invalid response from server' };
    }

    // Вернуть ответ с тем же статусом
    return NextResponse.json(responseData, { 
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      console.error('[API Proxy] Request timeout');
      return NextResponse.json(
        { detail: 'Request timeout' },
        { status: 504 }
      );
    }

    console.error('[API Proxy] Request failed:', error);
    return NextResponse.json(
      { detail: error.message || 'Internal server error' },
      { status: 500 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path, 'GET');
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path, 'POST');
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path, 'PUT');
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path, 'PATCH');
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxyRequest(request, path, 'DELETE');
}
