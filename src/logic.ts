/**
 * Extracts the digits from a string, collapsing leading zeros so that
 * "007" becomes "7" while "0" stays "0".
 */
export function normalizeDigits(text: string): string {
  return text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
}

/**
 * Converts a raw digit string (e.g. "123") into its numeric amount
 * (e.g. 1.23) for the given precision.
 */
export function digitsToNumber(digits: string, precision: number): number {
  if (!digits) {
    return 0;
  }
  return Number(digits) / Math.pow(10, precision);
}
