import { describe, expect, it } from 'vitest';
import { clubFormSchema, eventFormSchema, toDateTimeLocalValue } from './schemas';

describe('admin form validation schemas', () => {
  it('accepts a minimal valid event with empty optional fields', () => {
    const result = eventFormSchema.safeParse({
      title: 'Nakshatra',
      category: 'Other',
      summary: '',
      description: '',
      startAt: '',
      endAt: '',
      venue: '',
      posterUrl: '',
      registrationUrl: '',
      clubId: '',
      featured: true,
      status: 'published',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid registration URLs and end dates earlier than start dates', () => {
    const badUrl = eventFormSchema.safeParse({
      title: 'Workshop',
      category: 'Workshops',
      summary: '',
      description: '',
      startAt: '2026-10-10T12:00',
      endAt: '2026-10-10T10:00',
      venue: '',
      posterUrl: '',
      registrationUrl: 'javascript:alert(1)',
      clubId: '',
      featured: false,
      status: 'draft',
    });
    expect(badUrl.success).toBe(false);
    if (!badUrl.success) {
      const fields = badUrl.error.issues.map((i) => i.path.join('.'));
      expect(fields).toContain('registrationUrl');
      expect(fields).toContain('endAt');
    }
  });

  it('validates club social URLs and rejects invalid values', () => {
    const valid = clubFormSchema.safeParse({
      name: 'GDG',
      category: 'Technical',
      tagline: '',
      description: '',
      logoUrl: '',
      coverUrl: '',
      instagram: 'https://instagram.com/example',
      linkedin: '',
      website: 'https://example.org',
      github: '',
      x: '',
      youtube: '',
    });
    expect(valid.success).toBe(true);

    const invalid = clubFormSchema.safeParse({
      name: 'GDG',
      category: 'Technical',
      tagline: '',
      description: '',
      logoUrl: '',
      coverUrl: '',
      instagram: 'not-a-url',
      linkedin: '',
      website: '',
      github: '',
      x: '',
      youtube: '',
    });
    expect(invalid.success).toBe(false);
  });

  it('converts ISO timestamps cleanly for datetime-local inputs', () => {
    expect(toDateTimeLocalValue(undefined)).toBe('');
    expect(toDateTimeLocalValue('invalid-date')).toBe('');
    expect(toDateTimeLocalValue('2026-10-10T09:30:00.000Z')).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });
});
