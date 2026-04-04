import { NextRequest, NextResponse } from 'next/server';

const AUTH_BASE_URL = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:8003';
const AUTH_TOKEN_PATH = process.env.NEXT_PUBLIC_AUTH_TOKEN_PATH || '/api/v1/auth/oauth/token';

function getAuthTokenUrl() {
  return new URL(AUTH_TOKEN_PATH, AUTH_BASE_URL).toString();
}

type TokenRequestBody = {
  grant_type: 'password' | 'refresh_token';
  client_id: string;
  username?: string;
  password?: string;
  refresh_token?: string;
  scope?: string;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as TokenRequestBody;

  if (!body.grant_type || !body.client_id) {
    return NextResponse.json({ error: 'grant_type and client_id are required' }, { status: 400 });
  }

  const payload = new URLSearchParams({
    grant_type: body.grant_type,
    client_id: body.client_id,
    username: body.username || '',
    password: body.password || '',
    refresh_token: body.refresh_token || '',
    scope: body.scope || '',
  });

  const upstream = await fetch(getAuthTokenUrl(), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload,
    cache: 'no-store',
  });

  const json = await upstream.json();
  return NextResponse.json(json, { status: upstream.status });
}
