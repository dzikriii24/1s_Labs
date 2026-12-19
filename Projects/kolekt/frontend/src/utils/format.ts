export function formatPrice(price: number | null | undefined, currency = 'IDR'): string | null {
  if (price === null || price === undefined || Number.isNaN(price)) {
    return null;
  }
  try {
    return new Intl.NumberFormat(currency === 'IDR' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'IDR' ? 0 : 2,
    }).format(price);
  } catch {
    return `${currency} ${price.toLocaleString()}`;
  }
}

export interface WhatsAppOrderDetails {
  phone: string;
  productName: string;
  pageUrl: string;
  clubName?: string | null;
  collectionName?: string | null;
  brandName?: string | null;
  categoryName?: string | null;
  season?: string | null;
  productType?: string | null;
  priceLabel?: string | null;
  selectedVariants?: { group: string; value: string }[];
  quantity?: number;
}

export function buildWhatsAppUrl(details: WhatsAppOrderDetails): string {
  const digits = details.phone.replace(/[^\d]/g, '');
  const lines: string[] = [
    'Halo tim KOLEKT (1sLabs), saya ingin memesan produk berikut:',
    '',
    `• Produk: ${details.productName}`,
  ];

  if (details.categoryName) lines.push(`• Kategori: ${details.categoryName}`);
  if (details.collectionName || details.clubName) lines.push(`• Koleksi: ${details.collectionName || details.clubName}`);
  if (details.brandName) lines.push(`• Brand: ${details.brandName}`);
  if (details.season) lines.push(`• Edisi/Musim: ${details.season}`);
  if (details.productType) lines.push(`• Tipe: ${details.productType}`);

  if (details.selectedVariants && details.selectedVariants.length > 0) {
    for (const v of details.selectedVariants) {
      const label = v.group.toLowerCase() === 'size' ? 'Ukuran' : v.group;
      lines.push(`• ${label}: ${v.value}`);
    }
  }

  if (details.quantity && details.quantity > 0) {
    lines.push(`• Jumlah: ${details.quantity} pcs`);
  }

  if (details.priceLabel) {
    lines.push(`• Harga: ${details.priceLabel}`);
  }

  lines.push(`• Link: ${details.pageUrl}`);
  lines.push('');
  lines.push('Mohon info ketersediaan stok dan proses pemesanannya ya. Terima kasih!');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function formatWhatsAppDisplay(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('62') && digits.length >= 11) {
    const rest = digits.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return phone;
}

export function isValidExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
