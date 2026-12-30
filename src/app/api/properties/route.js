import { NextResponse } from 'next/server';
import { getStaffSession } from '@/server/auth';
import { createProperty, listProperties } from '@/server/store';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'Semua';
    const properties = await listProperties({ search, status });
    return NextResponse.json({ properties });
  } catch (err) {
    console.error('GET /api/properties error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat data properti.', details: err?.message || String(err) },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.title?.trim() || !body?.location?.trim() || !body?.waNumber?.trim()) {
      return NextResponse.json(
        { error: 'Judul, lokasi, dan nomor WA PIC wajib diisi.' },
        { status: 400 }
      );
    }
    const created = await createProperty(body);
    return NextResponse.json({ property: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/properties error:', err);
    return NextResponse.json(
      { error: 'Gagal menyimpan properti.', details: err?.message || String(err) },
      { status: 500 }
    );
  }
}
