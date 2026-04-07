import { NextRequest, NextResponse } from 'next/server';

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_API_URL || 'http://localhost:8003/api/v1/auth';

/**
 * GET /api/admin/users
 * Проксирует запрос к codelab-auth-service
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Получаем токен из cookies или headers
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Формируем URL для auth service
    const url = new URL(`${AUTH_SERVICE_URL}/admin/users`);
    
    // Копируем query параметры
    searchParams.forEach((value, key) => {
      url.searchParams.append(key, value);
    });

    console.log('[API Proxy] Forwarding request to:', url.toString());

    // Проксируем запрос к auth service
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[API Proxy] Error from auth service:', error);
      return NextResponse.json(
        { error: 'Failed to fetch users from auth service' },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('[API Proxy] Received data from auth service:', data);

    return NextResponse.json(data);
  } catch (error) {
    console.error('[API Proxy] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/users
 * Создание нового пользователя
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const url = `${AUTH_SERVICE_URL}/admin/users`;

    console.log('[API Proxy] Creating user:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[API Proxy] Error creating user:', error);
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('[API Proxy] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
