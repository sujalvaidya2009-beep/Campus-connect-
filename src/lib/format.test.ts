import { describe, expect, it } from 'vitest';
import {
  formatEventDate,
  formatEventDateTime,
  formatVenue,
  getInitials,
  isValidExternalUrl,
} from './format';

describe('format helpers', () => {
  it('returns factual placeholders for missing or invalid dates and venues', () => {
    expect(formatEventDate(undefined)).toBe('Date to be announced');
    expect(formatEventDate('not-a-date')).toBe('Date to be announced');
    expect(formatEventDateTime(undefined)).toBe('Date to be announced');
    expect(formatVenue(undefined)).toBe('Venue to be announced');
    expect(formatVenue('   ')).toBe('Venue to be announced');
    expect(formatVenue('Main Auditorium')).toBe('Main Auditorium');
  });

  it('formats valid dates using Intl.DateTimeFormat without throwing', () => {
    const label = formatEventDate('2027-02-14T10:00:00.000Z');
    expect(label).toMatch(/2027/);
    const range = formatEventDateTime(
      '2027-02-14T10:00:00.000Z',
      '2027-02-14T12:00:00.000Z',
    );
    expect(range).toContain('–');
  });

  it('generates clean initials for club fallback tiles', () => {
    expect(getInitials('GDG')).toBe('GDG');
    expect(getInitials('Cipher')).toBe('CIP');
    expect(getInitials('MITAOE Aerospace')).toBe('MA');
    expect(getInitials('Developers Student Club')).toBe('DS');
    expect(getInitials('')).toBe('?');
  });

  it('validates external URLs strictly as http or https', () => {
    expect(isValidExternalUrl('https://example.org/register')).toBe(true);
    expect(isValidExternalUrl('http://example.org')).toBe(true);
    expect(isValidExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isValidExternalUrl('ftp://example.org')).toBe(false);
    expect(isValidExternalUrl('')).toBe(false);
    expect(isValidExternalUrl(undefined)).toBe(false);
  });
});
