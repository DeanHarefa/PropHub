import { NextResponse } from 'next/server';
import { getStaffSession } from '@/server/auth';
import { deleteProperty, getPropertyById, updateProperty } from '@/server/store';

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const property = await getPropertyById(id);
    if (!property) {
      return NextResponse.json({ error: 'Properti tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ property });
  } catch (err) {
    console.error('GET /api/properties/[id] error:', err);
    return NextResponse.json({ error: 'Gagal memuat detail properti.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    if (!body?.title?.trim() || !body?.location?.trim() || !body?.waNumber?.trim()) {
      return NextResponse.json(
        { error: 'Judul, lokasi, dan nomor WA PIC wajib diisi.' },
        { status: 400 }
      );
    }
    const updated = await updateProperty(id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Properti tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ property: updated });
  } catch (err) {
    console.error('PUT /api/properties/[id] error:', err);
    return NextResponse.json(
      { error: 'Gagal memperbarui properti.', details: err?.message || String(err) },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const deleted = await deleteProperty(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Properti tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/properties/[id] error:', err);
    return NextResponse.json({ error: 'Gagal menghapus properti.' }, { status: 500 });
  }
}
