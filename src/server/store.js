import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { getSupabase, isSupabaseConfigured } from './supabase';

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'huniankita.json');

export const SAMPLE_PROPERTIES = [
  {
    id: 'hk-001',
    title: 'Rumah Minimalis Modern 2 Lantai di BSD City',
    status: 'Dijual',
    priceSale: 2350000000,
    priceRent: 0,
    location: 'BSD City, Tangerang Selatan',
    gmapsUrl: 'https://www.google.com/maps?q=BSD+City+Tangerang+Selatan',
    bedrooms: 4,
    bathrooms: 3,
    landArea: 128,
    buildingArea: 145,
    dimensions: '8 × 16 m',
    waNumber: '6281288990011',
    nearbyPlaces: [
      { name: '5 menit ke Tol Serbaraja', mapUrl: 'https://www.google.com/maps?q=Tol+Serbaraja' },
      { name: 'AEON Mall BSD', mapUrl: '' },
    ],
    description:
      'Hunian siap huni dengan sistem keamanan one gate system 24 jam, pencahayaan alami maksimal, serta carport untuk 2 mobil.',
    photos: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'hk-002',
    title: 'Townhouse Nyaman Dekat MRT Cipete',
    status: 'Disewa',
    priceSale: 0,
    priceRent: 145000000,
    location: 'Cipete, Jakarta Selatan',
    gmapsUrl: 'https://www.google.com/maps?q=Cipete+Jakarta+Selatan',
    bedrooms: 3,
    bathrooms: 2,
    landArea: 96,
    buildingArea: 120,
    dimensions: '6 × 16 m',
    waNumber: '6281288990022',
    nearbyPlaces: [
      { name: '7 menit ke Stasiun MRT Cipete Raya', mapUrl: 'https://www.google.com/maps?q=MRT+Cipete+Raya' },
      { name: 'Rumah Sakit Pondok Indah', mapUrl: 'https://www.google.com/maps?q=RS+Pondok+Indah' },
    ],
    description:
      'Rumah sewa tahunan di lingkungan tenang dan hijau, cocok untuk keluarga muda maupun ekspatriat.',
    photos: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'hk-003',
    title: 'Villa Tropis Siap Huni di Ubud',
    status: 'Dijual & Disewa',
    priceSale: 4800000000,
    priceRent: 280000000,
    location: 'Ubud, Gianyar, Bali',
    gmapsUrl: 'https://www.google.com/maps?q=Ubud+Gianyar+Bali',
    bedrooms: 4,
    bathrooms: 4,
    landArea: 300,
    buildingArea: 240,
    dimensions: '15 × 20 m',
    waNumber: '6281288990033',
    nearbyPlaces: [
      { name: '10 menit ke Ubud Art Market', mapUrl: 'https://www.google.com/maps?q=Ubud+Art+Market' },
      { name: 'Campuhan Ridge Walk', mapUrl: '' },
    ],
    description:
      'Villa tropis dengan kolam renang pribadi, taman luas, dan pemandangan persawahan yang asri. Tersedia untuk pembelian maupun sewa tahunan.',
    photos: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80',
    ],
  },
];

function mapRowToProperty(row) {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    priceSale: Number(row.price_sale ?? row.priceSale ?? 0),
    priceRent: Number(row.price_rent ?? row.priceRent ?? 0),
    location: row.location,
    gmapsUrl: row.gmaps_url ?? row.gmapsUrl ?? '',
    bedrooms: Number(row.bedrooms ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    landArea: Number(row.land_area ?? row.landArea ?? 0),
    buildingArea: Number(row.building_area ?? row.buildingArea ?? 0),
    dimensions: row.dimensions ?? '',
    waNumber: row.wa_number ?? row.waNumber ?? '',
    nearbyPlaces: Array.isArray(row.nearby_places ?? row.nearbyPlaces)
      ? (row.nearby_places ?? row.nearbyPlaces)
      : [],
    description: row.description ?? '',
    photos: Array.isArray(row.photos) ? row.photos : [],
    availabilityStatus: row.availability_status ?? row.availabilityStatus ?? 'Available',
    rentedUntil: row.rented_until ?? row.rentedUntil ?? '',
  };
}

function mapPropertyToRow(prop) {
  return {
    id: prop.id,
    title: prop.title,
    status: prop.status,
    price_sale: Number(prop.priceSale || 0),
    price_rent: Number(prop.priceRent || 0),
    location: prop.location,
    gmaps_url: prop.gmapsUrl || '',
    bedrooms: Number(prop.bedrooms || 0),
    bathrooms: Number(prop.bathrooms || 0),
    land_area: Number(prop.landArea || 0),
    building_area: Number(prop.buildingArea || 0),
    dimensions: prop.dimensions || '',
    wa_number: prop.waNumber || '',
    nearby_places: Array.isArray(prop.nearbyPlaces) ? prop.nearbyPlaces : [],
    description: prop.description || '',
    photos: Array.isArray(prop.photos) ? prop.photos : [],
    availability_status: prop.availabilityStatus || 'Available',
    rented_until: prop.availabilityStatus === 'Rented' && prop.rentedUntil ? prop.rentedUntil : null,
    updated_at: new Date().toISOString(),
  };
}

function ensureLocalData() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = {
      properties: SAMPLE_PROPERTIES,
      staffUsers: [
        {
          id: 'staff-demo',
          name: 'Admin Demo',
          email: 'staff@huniankita.id',
          passwordHash: bcrypt.hashSync('staff123', 10),
          createdAt: new Date().toISOString(),
        },
      ],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function saveLocalData(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export async function listProperties({ search = '', status = 'Semua' } = {}) {
  let items = [];
  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    let query = supabase.from('properties').select('*').order('created_at', { ascending: false });
    if (status && status !== 'Semua') {
      query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) throw error;
    items = (data || []).map(mapRowToProperty);
  } else {
    const local = ensureLocalData();
    items = local.properties.map(mapRowToProperty);
    if (status && status !== 'Semua') {
      items = items.filter((p) => p.status === status);
    }
  }

  const q = search.trim().toLowerCase();
  if (q) {
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
    );
  }
  return items;
}

export async function getPropertyById(id) {
  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRowToProperty(data) : null;
  }
  const local = ensureLocalData();
  const found = local.properties.find((p) => p.id === id);
  return found ? mapRowToProperty(found) : null;
}

export async function createProperty(payload) {
  const id = payload.id || `hk-${Date.now().toString(36)}`;
  const normalized = mapRowToProperty({ ...payload, id });

  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const row = { ...mapPropertyToRow(normalized), created_at: new Date().toISOString() };
    const { data, error } = await supabase.from('properties').insert(row).select('*').single();
    if (error) throw error;
    return mapRowToProperty(data);
  }

  const local = ensureLocalData();
  local.properties.unshift(normalized);
  saveLocalData(local);
  return normalized;
}

export async function updateProperty(id, payload) {
  const normalized = mapRowToProperty({ ...payload, id });

  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('properties')
      .update(mapPropertyToRow(normalized))
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return mapRowToProperty(data);
  }

  const local = ensureLocalData();
  const idx = local.properties.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  local.properties[idx] = normalized;
  saveLocalData(local);
  return normalized;
}

export async function deleteProperty(id) {
  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const { error } = await supabase.from('properties').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  const local = ensureLocalData();
  const next = local.properties.filter((p) => p.id !== id);
  if (next.length === local.properties.length) return false;
  local.properties = next;
  saveLocalData(local);
  return true;
}

export async function findStaffByEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('staff_users')
      .select('id, name, email, password_hash')
      .eq('email', normalizedEmail)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      passwordHash: data.password_hash,
    };
  }

  const local = ensureLocalData();
  return local.staffUsers.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
}

export async function createStaffUser({ name, email, passwordHash }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('staff_users')
      .insert({ name: name.trim(), email: normalizedEmail, password_hash: passwordHash })
      .select('id, name, email')
      .single();
    if (error) throw error;
    return data;
  }

  const local = ensureLocalData();
  const user = {
    id: `staff-${Date.now().toString(36)}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  local.staffUsers.push(user);
  saveLocalData(local);
  return { id: user.id, name: user.name, email: user.email };
}
