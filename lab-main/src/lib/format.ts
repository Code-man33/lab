export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

/**
 * Compares a numeric result value against a reference range like "13.0 - 17.0",
 * "Upto 40", "Less than 200", "More than 40", or a single upper bound like "0 - 4".
 * Returns 'low' | 'high' | 'normal', or null when the value or range is not numeric.
 */
export function classifyValue(value: string, ref: string | null | undefined): 'low' | 'high' | 'normal' | null {
  if (!ref) return null;
  const num = parseFloat(value.replace(/,/g, ''));
  if (isNaN(num)) return null;

  const rangeMatch = ref.match(/(-?\d+(?:\.\d+)?)\s*[-–to]+\s*(-?\d+(?:\.\d+)?)/i);
  if (rangeMatch) {
    const lo = parseFloat(rangeMatch[1]);
    const hi = parseFloat(rangeMatch[2]);
    if (num < lo) return 'low';
    if (num > hi) return 'high';
    return 'normal';
  }

  const lessMatch = ref.match(/(?:less than|upto|up to|max|maximum|<)\s*(-?\d+(?:\.\d+)?)/i);
  if (lessMatch) {
    return num > parseFloat(lessMatch[1]) ? 'high' : 'normal';
  }

  const moreMatch = ref.match(/(?:more than|greater than|min|minimum|>)\s*(-?\d+(?:\.\d+)?)/i);
  if (moreMatch) {
    return num < parseFloat(moreMatch[1]) ? 'low' : 'normal';
  }

  return null;
}
