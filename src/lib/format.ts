const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const groupedFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

export function rawNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function nonNegative(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function safeDiv(numerator: number, denominator: number): number {
  return denominator > 0 ? numerator / denominator : 0;
}

export function formatMoney(value: unknown): string {
  return inrFormatter.format(rawNumber(value));
}

export function formatCompact(value: unknown): string {
  const n = rawNumber(value);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  return formatMoney(abs * (sign ? -1 : 1));
}

export function formatNumber(value: unknown): string {
  return numberFormatter.format(rawNumber(value));
}

export function formatGroupedInteger(value: unknown): string {
  return groupedFormatter.format(rawNumber(value));
}

export function formatFixed2(value: unknown): string {
  return Number(rawNumber(value).toFixed(2)).toString();
}

export function parseCurrencyInput(value: string): number {
  const cleaned = value.replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function slugifyFilename(name: string, fallback = 'ddl-project'): string {
  const slug = name
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return slug || fallback;
}
