import { NextResponse } from 'next/server';
import { getStaffSession, isGateUnlocked } from '@/server/auth';

export async function GET() {
  const gateUnlocked = await isGateUnlocked();
  const user = await getStaffSession();
  return NextResponse.json({ gateUnlocked, user });
}
