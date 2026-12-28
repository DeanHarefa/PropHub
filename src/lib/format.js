export function formatRupiah(amount) {
  const num = Number(amount || 0);
  if (!num) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getGoogleMapsEmbedUrl(property) {
  const rawUrl = (property?.gmapsUrl || '').trim();
  const fallbackQuery = (property?.location || '').trim() || 'Indonesia';
  let query = fallbackQuery;

  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
      if (qParam) {
        query = qParam;
      } else {
        query = fallbackQuery;
      }
    } catch {
      query = rawUrl;
    }
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function getWhatsAppUrl(property) {
  let waNumber = String(property?.waNumber || '').replace(/[^0-9]/g, '');
  if (waNumber.startsWith('0')) {
    waNumber = `62${waNumber.slice(1)}`;
  }
  const parts = [];
  if (property.status === 'Dijual' || property.status === 'Dijual & Disewa') {
    parts.push(`Harga Jual: ${formatRupiah(property.priceSale)}`);
  }
  if (property.status === 'Disewa' || property.status === 'Dijual & Disewa') {
    parts.push(`Harga Sewa: ${formatRupiah(property.priceRent)}/tahun`);
  }
  const message = [
    `Halo, saya tertarik dengan properti *${property.title}*.`,
    `Status: ${property.status}`,
    ...parts,
    `Lokasi: ${property.location}`,
    '',
    'Boleh info lebih lanjut?',
  ].join('\n');

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

export function getStatusColor(status) {
  if (status === 'Dijual') return 'success';
  if (status === 'Disewa') return 'info';
  return 'warning';
}
