import { parseDate } from '../lib/format';
import type { Category, Club, EventItem, EventTimeScope } from './types';

export interface EventFilterCriteria {
  query?: string;
  category?: Category | 'All';
  scope?: EventTimeScope;
  savedOnly?: boolean;
  bookmarkIds?: readonly string[];
  now?: Date;
}

export function isPastEvent(event: EventItem, now: Date = new Date()): boolean {
  const reference = parseDate(event.endAt) ?? parseDate(event.startAt);
  if (!reference) return false;
  return reference.getTime() < now.getTime();
}

export function sortEventsByStartDate(events: readonly EventItem[]): EventItem[] {
  return [...events].sort((a, b) => {
    const dateA = parseDate(a.startAt)?.getTime() ?? null;
    const dateB = parseDate(b.startAt)?.getTime() ?? null;

    if (dateA !== null && dateB !== null) {
      if (dateA !== dateB) return dateA - dateB;
      return a.title.localeCompare(b.title);
    }
    if (dateA !== null) return -1;
    if (dateB !== null) return 1;
    return a.title.localeCompare(b.title);
  });
}

export function filterAndSortEvents(
  events: readonly EventItem[],
  clubs: readonly Club[],
  criteria: EventFilterCriteria,
): EventItem[] {
  const query = criteria.query?.trim().toLowerCase() ?? '';
  const category = criteria.category ?? 'All';
  const scope = criteria.scope ?? 'upcoming';
  const savedOnly = criteria.savedOnly ?? false;
  const bookmarkSet = new Set(criteria.bookmarkIds ?? []);
  const now = criteria.now ?? new Date();

  const clubNameById = new Map<string, string>();
  for (const club of clubs) {
    clubNameById.set(club.id, club.name.toLowerCase());
  }

  const filtered = events.filter((event) => {
    if (savedOnly && !bookmarkSet.has(event.id)) {
      return false;
    }

    if (category !== 'All' && event.category !== category) {
      return false;
    }

    const past = isPastEvent(event, now);
    if (scope === 'upcoming' && past) return false;
    if (scope === 'past' && !past) return false;

    if (query.length > 0) {
      const clubName = event.clubId ? clubNameById.get(event.clubId) ?? '' : '';
      const haystack = [event.title, event.summary ?? '', event.venue ?? '', clubName]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  if (scope === 'past') {
    return [...filtered].sort((a, b) => {
      const dateA = parseDate(a.startAt)?.getTime() ?? 0;
      const dateB = parseDate(b.startAt)?.getTime() ?? 0;
      return dateB - dateA;
    });
  }

  return sortEventsByStartDate(filtered);
}

export function splitClubActivities(
  events: readonly EventItem[],
  clubId: string,
  now: Date = new Date(),
): { upcoming: EventItem[]; past: EventItem[] } {
  const linked = events.filter((event) => event.clubId === clubId && event.status === 'published');
  const upcoming: EventItem[] = [];
  const past: EventItem[] = [];

  for (const event of linked) {
    if (isPastEvent(event, now)) {
      past.push(event);
    } else {
      upcoming.push(event);
    }
  }

  past.sort((a, b) => {
    const dateA = parseDate(a.startAt)?.getTime() ?? 0;
    const dateB = parseDate(b.startAt)?.getTime() ?? 0;
    return dateB - dateA;
  });

  return {
    upcoming: sortEventsByStartDate(upcoming),
    past,
  };
}
