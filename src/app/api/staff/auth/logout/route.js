import { NextResponse } from 'next/server';
import { GATE_COOKIE, SESSION_COOKIE } from '@/server/auth';

export async function POST() {
  const response = NextResponse.json({ success: true });
  // Clear both session and security gate per PRD requirement
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  response.cookies.set(GATE_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
