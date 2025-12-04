import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const authCookie = req.cookies.get('auth');
    if (!authCookie) {
      return NextResponse.json({ ok: false, user: null }, { status: 401 });
    }

    const user = JSON.parse(authCookie.value);
    return NextResponse.json({ ok: true, user });
  } catch (err) {
    console.error('Failed to get user from cookie', err);
    return NextResponse.json({ ok: false, user: null }, { status: 400 });
  }
}
