export const DEFAULT_WHATSAPP = "https://wa.me/967779662255";

export function formatPrice(value: number): string {
  return value.toLocaleString("en-US");
}

export function priceLabel(value: number): string {
  return `${formatPrice(value)} ر.ي`;
}

export function phoneToTel(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function buildWhatsAppLink(base: string | undefined, message?: string): string {
  const root = (base && /^https:\/\//i.test(base) ? base : DEFAULT_WHATSAPP).split("?")[0];
  return message ? `${root}?text=${encodeURIComponent(message)}` : root;
}

export function planMessage(name: string, price: number): string {
  return `السلام عليكم، أرغب في الاستفسار والاشتراك في باقة ${name} بسعر ${priceLabel(price)}. أرجو تزويدي بالتفاصيل.`;
}

export function mediaOrDefault(url: string | undefined | null, fallback: string): string {
  return url && url.length > 0 ? url : fallback;
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
