-- HunianKita Database Schema (Supabase / PostgreSQL)

CREATE TABLE IF NOT EXISTS staff_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Dijual', 'Disewa', 'Dijual & Disewa')),
  price_sale BIGINT NOT NULL DEFAULT 0,
  price_rent BIGINT NOT NULL DEFAULT 0,
  location TEXT NOT NULL,
  gmaps_url TEXT NOT NULL DEFAULT '',
  bedrooms INTEGER NOT NULL DEFAULT 0,
  bathrooms INTEGER NOT NULL DEFAULT 0,
  land_area INTEGER NOT NULL DEFAULT 0,
  building_area INTEGER NOT NULL DEFAULT 0,
  dimensions TEXT NOT NULL DEFAULT '',
  wa_number TEXT NOT NULL,
  nearby_places JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL DEFAULT '',
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at DESC);

-- Grant privileges to service_role (required for newer Supabase secret keys)
GRANT ALL PRIVILEGES ON TABLE public.properties TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.staff_users TO service_role;

-- Migration for availability status (Available / Rented / Sold) & rental end date
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS availability_status TEXT NOT NULL DEFAULT 'Available'
    CHECK (availability_status IN ('Available', 'Rented', 'Sold')),
  ADD COLUMN IF NOT EXISTS rented_until DATE;

-- Seed sample properties
INSERT INTO properties (
  id, title, status, price_sale, price_rent, location, gmaps_url,
  bedrooms, bathrooms, land_area, building_area, dimensions, wa_number,
  nearby_places, description, photos
) VALUES
(
  'hk-001',
  'Rumah Minimalis Modern 2 Lantai di BSD City',
  'Dijual',
  2350000000,
  0,
  'BSD City, Tangerang Selatan',
  'https://www.google.com/maps?q=BSD+City+Tangerang+Selatan',
  4,
  3,
  128,
  145,
  '8 × 16 m',
  '6281288990011',
  '[{"name":"5 menit ke Tol Serbaraja","mapUrl":"https://www.google.com/maps?q=Tol+Serbaraja"},{"name":"AEON Mall BSD","mapUrl":""}]'::jsonb,
  'Hunian siap huni dengan sistem keamanan one gate system 24 jam, pencahayaan alami maksimal, serta carport untuk 2 mobil.',
  '["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80"]'::jsonb
),
(
  'hk-002',
  'Townhouse Nyaman Dekat MRT Cipete',
  'Disewa',
  0,
  145000000,
  'Cipete, Jakarta Selatan',
  'https://www.google.com/maps?q=Cipete+Jakarta+Selatan',
  3,
  2,
  96,
  120,
  '6 × 16 m',
  '6281288990022',
  '[{"name":"7 menit ke Stasiun MRT Cipete Raya","mapUrl":"https://www.google.com/maps?q=MRT+Cipete+Raya"},{"name":"Rumah Sakit Pondok Indah","mapUrl":"https://www.google.com/maps?q=RS+Pondok+Indah"}]'::jsonb,
  'Rumah sewa tahunan di lingkungan tenang dan hijau, cocok untuk keluarga muda maupun ekspatriat.',
  '["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80","https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80"]'::jsonb
),
(
  'hk-003',
  'Villa Tropis Siap Huni di Ubud',
  'Dijual & Disewa',
  4800000000,
  280000000,
  'Ubud, Gianyar, Bali',
  'https://www.google.com/maps?q=Ubud+Gianyar+Bali',
  4,
  4,
  300,
  240,
  '15 × 20 m',
  '6281288990033',
  '[{"name":"10 menit ke Ubud Art Market","mapUrl":"https://www.google.com/maps?q=Ubud+Art+Market"},{"name":"Campuhan Ridge Walk","mapUrl":""}]'::jsonb,
  'Villa tropis dengan kolam renang pribadi, taman luas, dan pemandangan persawahan yang asri. Tersedia untuk pembelian maupun sewa tahunan.',
  '["https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1000&q=80","https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;
