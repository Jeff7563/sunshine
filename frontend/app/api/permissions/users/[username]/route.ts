import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/config/api';

type RouteContext = {
  params: Promise<{
    username: string;
  }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      return NextResponse.json({ error: 'Authorization header is required' }, { status: 401 });
    }

    const { username } = await context.params;
    const response = await fetch(`${BACKEND_URL}/permissions/users/${encodeURIComponent(username)}`, {
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json().catch(() => []);

    if (!response.ok) {
      return NextResponse.json({ error: data.error || 'Failed to fetch permissions' }, { status: response.status });
    }

    return NextResponse.json({ permissions: Array.isArray(data) ? data : data.permissions || [] });
  } catch (error) {
    console.error('Permissions detail API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}