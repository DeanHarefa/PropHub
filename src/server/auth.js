import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'huniankita-dev-secret-change-me';
export const GATE_PASSWORD = process.env.STAFF_GATE_PASSWORD || 'ADMIN2026';

export const GATE_COOKIE = 'hk_gate';
export const SESSION_COOKIE = 'hk_staff_token';

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function isGateUnlocked() {
  const cookieStore = await cookies();
  const gate = cookieStore.get(GATE_COOKIE)?.value;
  if (!gate) return false;
  const payload = verifyToken(gate);
  return payload?.gate === true;
}

export async function getStaffSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload?.id || !payload?.email) return null;
  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
  };
}
