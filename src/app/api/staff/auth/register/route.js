import { NextResponse } from 'next/server';
import {
  hashPassword,
  isGateUnlocked,
  SESSION_COOKIE,
  signToken,
} from '@/server/auth';
import { createStaffUser, findStaffByEmail } from '@/server/store';

export async function POST(request) {
  const unlocked = await isGateUnlocked();
  if (!unlocked) {
    return NextResponse.json({ error: 'Gerbang keamanan belum dibuka.' }, { status: 403 });
  }

  try {
    const { name, email, password } = await request.json();
    if (!name?.trim() || !email?.trim() || !password || String(password).length < 6) {
      return NextResponse.json(
        { error: 'Nama, email, dan password (min. 6 karakter) wajib diisi.' },
        { status: 400 }
      );
    }

    const existing = await findStaffByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await createStaffUser({ name, email, passwordHash });
    const token = signToken(user);

    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Gagal mendaftarkan akun staff.' }, { status: 500 });
  }
}
