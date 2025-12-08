import { NextResponse } from 'next/server';
import seedUsers from '../../../../lib/seedUsers';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    console.log('Login attempt:', { email, password_len: password.length });

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: 'Email and password required' }, { status: 400 });
    }

    // Find user in seed users
    console.log('Available users:', seedUsers.map(u => u.email));
    const user = seedUsers.find((u) => u.email === email);
    console.log('User found:', !!user);
    if (!user) {
      return NextResponse.json({ ok: false, error: 'Invalid credentials' }, { status: 401 });
    }

    const stored = user.password;
    if (!stored) {
      return NextResponse.json({ ok: false, error: 'Invalid credentials' }, { status: 401 });
    }

    // Compare passwords as plain text
    console.log('Comparing passwords...');
    const match = password === stored;
    console.log('Password match:', match);
    if (!match) {
      return NextResponse.json({ ok: false, error: 'Invalid credentials' }, { status: 401 });
    }

    // Authentication successful — return minimal user info (do not return password)
    const safeUser = { id: user.id, email: user.email, staffId: user.staffId, bankbranch: user.bankbranch, role: user.role };
    
    // Log the login
    try {
      await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/logs/access`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: user.staffId,
          role: user.role,
          action: 'login',
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (logErr) {
      console.error('Failed to log login:', logErr);
      // Continue anyway - don't fail authentication if logging fails
    }
    
    // Set auth cookie
    const response = NextResponse.json({ ok: true, user: safeUser });
    response.cookies.set('auth', JSON.stringify(safeUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });
    
    return response;
  } catch (err) {
    console.error('Auth login error', err);
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
