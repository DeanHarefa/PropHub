import { NextResponse } from 'next/server';
import { GATE_COOKIE, GATE_PASSWORD, signToken } from '@/server/auth';

export async function POST(request) {
  try {
    const { password } = await request.json();
    if (String(password || '') !== GATE_PASSWORD) {
      return NextResponse.json({ error: 'Password gerbang salah.' }, { status: 401 });
    }

    const token = signToken({ gate: true });
    const response = NextResponse.json({ unlocked: true });
    response.cookies.set(GATE_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ unlocked: false });
  response.cookies.set(GATE_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
