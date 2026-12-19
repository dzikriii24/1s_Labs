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

export function buildWhatsAppUrl(phone: string, productName: string, pageUrl: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const message = `Hi, I'm interested in "${productName}" listed on KOLEKT (${pageUrl}).`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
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

