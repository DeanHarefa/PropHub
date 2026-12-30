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

export function getAvailabilityLabel(status) {
  if (status === 'Rented') return 'Rented';
  if (status === 'Sold') return 'Sold';
  return 'Available';
}

export function getRentalCountdown(rentedUntil) {
  if (!rentedUntil) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const parts = String(rentedUntil).slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const formattedDate = target.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const formatDuration = (startDate, endDate) => {
    let years = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth() - startDate.getMonth();
    let days = endDate.getDate() - startDate.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthLastDay = new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate();
      days += prevMonthLastDay;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const chunks = [];
    if (years > 0) chunks.push(`${years} tahun`);
    if (months > 0) chunks.push(`${months} bulan`);
    if (days > 0 || chunks.length === 0) chunks.push(`${days} hari`);
    return chunks.join(' ');
  };

  if (diffDays > 0) {
    return {
      text: `Sisa ${formatDuration(today, target)}`,
      dateText: formattedDate,
      expired: false,
      diffDays,
    };
  }
  if (diffDays === 0) {
    return { text: 'Berakhir hari ini', dateText: formattedDate, expired: false, diffDays: 0 };
  }
  return {
    text: `Lewat ${formatDuration(target, today)}`,
    dateText: formattedDate,
    expired: true,
    diffDays,
  };
}
