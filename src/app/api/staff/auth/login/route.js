import { NextResponse } from 'next/server';
import {
  isGateUnlocked,
  SESSION_COOKIE,
  signToken,
  verifyPassword,
} from '@/server/auth';
import { findStaffByEmail } from '@/server/store';

export async function POST(request) {
  const unlocked = await isGateUnlocked();
  if (!unlocked) {
    return NextResponse.json({ error: 'Gerbang keamanan belum dibuka.' }, { status: 403 });
  }

  try {
    const { email, password } = await request.json();
    if (!email?.trim() || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi.' }, { status: 400 });
    }

    const user = await findStaffByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'Email atau password salah.' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Email atau password salah.' }, { status: 401 });
    }

    const sessionUser = { id: user.id, name: user.name, email: user.email };
    const token = signToken(sessionUser);

    const response = NextResponse.json({ user: sessionUser });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Gagal login.' }, { status: 500 });
  }
}
