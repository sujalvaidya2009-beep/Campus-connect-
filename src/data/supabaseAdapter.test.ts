import { describe, expect, it } from 'vitest';
import { mapClubRow, mapEventRow } from './supabaseAdapter';

describe('supabaseAdapter row mappers', () => {
  it('maps database event rows to domain EventItem with null-safe optional fields', () => {
    const mapped = mapEventRow({
      id: 'uuid-1',
      slug: 'nakshatra',
      title: 'Nakshatra',
      category: 'Other',
      summary: null,
      description: '  ',
      start_at: null,
      end_at: null,
      venue: null,
      poster_url: null,
      registration_url: null,
      club_id: null,
      featured: true,
      status: 'published',
      created_at: '2026-01-01T00:00:00.000Z',
    });

    expect(mapped).toEqual({
      id: 'uuid-1',
      slug: 'nakshatra',
      title: 'Nakshatra',
      category: 'Other',
      summary: undefined,
      description: undefined,
      startAt: undefined,
      endAt: undefined,
      venue: undefined,
      posterUrl: undefined,
      registrationUrl: undefined,
      clubId: undefined,
      featured: true,
      status: 'published',
      createdAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('normalizes unknown event category to Other and preserves valid club socials', () => {
    const ev = mapEventRow({
      id: 'uuid-2',
      slug: 'test-ev',
      title: 'Test',
      category: 'UnknownCategory',
      summary: 'Hello',
      description: null,
      start_at: '2026-11-01T10:00:00.000Z',
      end_at: null,
      venue: 'Hall A',
      poster_url: null,
      registration_url: 'https://example.org',
      club_id: 'club-1',
      featured: false,
      status: 'draft',
      created_at: '2026-01-01T00:00:00.000Z',
    });
    expect(ev.category).toBe('Other');
    expect(ev.status).toBe('draft');

    const club = mapClubRow({
      id: 'club-1',
      slug: 'gdg',
      name: 'GDG',
      category: 'Technical',
      tagline: null,
      description: null,
      logo_url: null,
      cover_url: null,
      socials: { github: 'https://github.com/example', instagram: '   ' },
      created_at: '2026-01-01T00:00:00.000Z',
    });
    expect(club.socials.github).toBe('https://github.com/example');
    expect(club.socials.instagram).toBeUndefined();
  });
});
