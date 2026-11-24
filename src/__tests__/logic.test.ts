import { digitsToNumber, normalizeDigits } from '../logic';

describe('normalizeDigits', () => {
  it('extracts digits from formatted text', () => {
    expect(normalizeDigits('$ 1,234.56')).toBe('123456');
  });

  it('returns an empty string when there are no digits', () => {
    expect(normalizeDigits('')).toBe('');
    expect(normalizeDigits('$ .')).toBe('');
  });

  it('collapses leading zeros but keeps a single zero', () => {
    expect(normalizeDigits('007')).toBe('7');
    expect(normalizeDigits('00')).toBe('0');
    expect(normalizeDigits('0')).toBe('0');
  });
});

describe('digitsToNumber', () => {
  it('converts digits to the numeric amount', () => {
    expect(digitsToNumber('123', 2)).toBe(1.23);
    expect(digitsToNumber('1', 2)).toBe(0.01);
    expect(digitsToNumber('123456', 2)).toBe(1234.56);
  });

  it('supports other precisions', () => {
    expect(digitsToNumber('123', 0)).toBe(123);
    expect(digitsToNumber('123', 4)).toBe(0.0123);
  });

  it('returns 0 for empty digits', () => {
    expect(digitsToNumber('', 2)).toBe(0);
  });
});
