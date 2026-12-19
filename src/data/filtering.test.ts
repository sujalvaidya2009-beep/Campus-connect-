import { describe, expect, it } from 'vitest';
import { filterAndSortEvents, sortEventsByStartDate, splitClubActivities } from './filtering';
import type { Club, EventItem } from './types';

const TEST_CLUBS: Club[] = [
  {
    id: 'club-a',
    slug: 'gdg',
    name: 'GDG',
    category: 'Technical',
    socials: {},
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'club-b',
    slug: 'e-cell',
    name: 'E-Cell',
    category: 'Entrepreneurship',
    socials: {},
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

const TEST_EVENTS: EventItem[] = [
  {
    id: 'ev-undated',
    slug: 'nakshatra',
    title: 'Nakshatra',
    category: 'Other',
    featured: true,
    status: 'published',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'ev-future-late',
    slug: 'cloud-summit',
    title: 'Cloud Summit',
    category: 'Technical',
    summary: 'Container basics',
    venue: 'Auditorium',
    startAt: '2027-03-10T10:00:00.000Z',
    clubId: 'club-a',
    featured: false,
    status: 'published',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'ev-future-soon',
    slug: 'pitch-day',
    title: 'Pitch Day',
    category: 'Competitions',
    summary: 'Startup demo day',
    venue: 'Seminar Hall',
    startAt: '2027-01-15T10:00:00.000Z',
    clubId: 'club-b',
    featured: false,
    status: 'published',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'ev-past',
    slug: 'winter-sprint',
    title: 'Winter Sprint',
    category: 'Hackathons',
    venue: 'Lab 3',
    startAt: '2025-11-01T09:00:00.000Z',
    endAt: '2025-11-02T18:00:00.000Z',
    clubId: 'club-a',
    featured: false,
    status: 'published',
    createdAt: '2025-10-01T00:00:00.000Z',
  },
];

const NOW = new Date('2026-06-01T12:00:00.000Z');

describe('event filtering and sorting', () => {
  it('sorts dated events ascending and puts undated events last', () => {
    const sorted = sortEventsByStartDate(TEST_EVENTS);
    expect(sorted.map((e) => e.id)).toEqual([
      'ev-past',
      'ev-future-soon',
      'ev-future-late',
      'ev-undated',
    ]);
  });

  it('filters upcoming events and includes undated events at the end', () => {
    const upcoming = filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
      scope: 'upcoming',
      now: NOW,
    });
    expect(upcoming.map((e) => e.id)).toEqual(['ev-future-soon', 'ev-future-late', 'ev-undated']);
  });

  it('filters past events only', () => {
    const past = filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
      scope: 'past',
      now: NOW,
    });
    expect(past.map((e) => e.id)).toEqual(['ev-past']);
  });

  it('filters by category and search query across title, summary, venue, and club name', () => {
    expect(
      filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
        scope: 'upcoming',
        category: 'Technical',
        now: NOW,
      }).map((e) => e.id),
    ).toEqual(['ev-future-late']);

    expect(
      filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
        scope: 'upcoming',
        query: 'gdg',
        now: NOW,
      }).map((e) => e.id),
    ).toEqual(['ev-future-late']);

    expect(
      filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
        scope: 'upcoming',
        query: 'seminar',
        now: NOW,
      }).map((e) => e.id),
    ).toEqual(['ev-future-soon']);

    expect(
      filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
        scope: 'upcoming',
        query: 'container',
        now: NOW,
      }).map((e) => e.id),
    ).toEqual(['ev-future-late']);
  });

  it('filters saved bookmarks when savedOnly is true', () => {
    const saved = filterAndSortEvents(TEST_EVENTS, TEST_CLUBS, {
      scope: 'upcoming',
      savedOnly: true,
      bookmarkIds: ['ev-undated'],
      now: NOW,
    });
    expect(saved.map((e) => e.id)).toEqual(['ev-undated']);
  });

  it('splits linked published club events into upcoming and past automatically', () => {
    const result = splitClubActivities(TEST_EVENTS, 'club-a', NOW);
    expect(result.upcoming.map((e) => e.id)).toEqual(['ev-future-late']);
    expect(result.past.map((e) => e.id)).toEqual(['ev-past']);
  });
});
