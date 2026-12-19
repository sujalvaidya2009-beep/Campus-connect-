import { ensureUniqueSlug } from '../lib/slug';
import { safeLocalGet, safeLocalSet } from '../lib/storage';
import { SEED_CLUBS, SEED_EVENTS } from './seed';
import type {
  Club,
  DataRepository,
  EventItem,
  ListEventsOptions,
  ToggleInterestResult,
  UploadBucket,
  UpsertClubInput,
  UpsertEventInput,
} from './types';

const EVENTS_KEY = 'cc:local:events';
const CLUBS_KEY = 'cc:local:clubs';
const INTERESTS_KEY = 'cc:local:interests';

type InterestMap = Record<string, string[]>;

function cloneClub(club: Club): Club {
  return {
    ...club,
    socials: { ...club.socials },
  };
}

function cloneEvent(event: EventItem): EventItem {
  return { ...event };
}

function makeId(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID()}`;
    }
  } catch {
    // Fallback below
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readJson<T>(key: string): T | null {
  const raw = safeLocalGet(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function loadClubs(): Club[] {
  const stored = readJson<Club[]>(CLUBS_KEY);
  if (Array.isArray(stored)) {
    return stored.map(cloneClub);
  }
  return SEED_CLUBS.map(cloneClub);
}

function saveClubs(clubs: Club[]): void {
  safeLocalSet(CLUBS_KEY, JSON.stringify(clubs));
}

function loadEvents(): EventItem[] {
  const stored = readJson<EventItem[]>(EVENTS_KEY);
  if (Array.isArray(stored)) {
    return stored.map(cloneEvent);
  }
  return SEED_EVENTS.map(cloneEvent);
}

function saveEvents(events: EventItem[]): void {
  safeLocalSet(EVENTS_KEY, JSON.stringify(events));
}

function loadInterests(): InterestMap {
  const stored = readJson<InterestMap>(INTERESTS_KEY);
  if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
    return stored;
  }
  return {};
}

function saveInterests(map: InterestMap): void {
  safeLocalSet(INTERESTS_KEY, JSON.stringify(map));
}

function cleanOptional(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function createLocalAdapter(): DataRepository {
  return {
    mode: 'local',

    async listEvents(options?: ListEventsOptions): Promise<EventItem[]> {
      const events = loadEvents();
      if (options?.includeDrafts) return events;
      return events.filter((event) => event.status === 'published');
    },

    async getEventBySlug(slug: string, options?: ListEventsOptions): Promise<EventItem | null> {
      const events = loadEvents();
      const found = events.find((event) => event.slug === slug);
      if (!found) return null;
      if (!options?.includeDrafts && found.status !== 'published') return null;
      return found;
    },

    async listClubs(): Promise<Club[]> {
      return loadClubs();
    },

    async getClubBySlug(slug: string): Promise<Club | null> {
      const clubs = loadClubs();
      return clubs.find((club) => club.slug === slug) ?? null;
    },

    async upsertEvent(input: UpsertEventInput): Promise<EventItem> {
      const events = loadEvents();
      const existingIndex = input.id ? events.findIndex((e) => e.id === input.id) : -1;
      const existing = existingIndex >= 0 ? events[existingIndex] : undefined;

      const slugSource = cleanOptional(input.slug) ?? input.title;
      const slug = ensureUniqueSlug(
        slugSource,
        events.map((e) => e.slug),
        existing?.slug,
      );

      const record: EventItem = {
        id: existing?.id ?? input.id ?? makeId('event'),
        slug,
        title: input.title.trim(),
        category: input.category,
        summary: cleanOptional(input.summary),
        description: cleanOptional(input.description),
        startAt: cleanOptional(input.startAt),
        endAt: cleanOptional(input.endAt),
        venue: cleanOptional(input.venue),
        posterUrl: cleanOptional(input.posterUrl),
        registrationUrl: cleanOptional(input.registrationUrl),
        clubId: cleanOptional(input.clubId),
        featured: Boolean(input.featured),
        status: input.status,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };

      const nextEvents =
        existingIndex >= 0
          ? events.map((e, i) => (i === existingIndex ? record : e))
          : [...events, record];

      saveEvents(nextEvents);
      return cloneEvent(record);
    },

    async deleteEvent(id: string): Promise<void> {
      const events = loadEvents();
      const next = events.filter((event) => event.id !== id);
      saveEvents(next);

      const interests = loadInterests();
      if (id in interests) {
        const updated: InterestMap = {};
        for (const [key, value] of Object.entries(interests)) {
          if (key !== id) updated[key] = value;
        }
        saveInterests(updated);
      }
    },

    async upsertClub(input: UpsertClubInput): Promise<Club> {
      const clubs = loadClubs();
      const existingIndex = input.id ? clubs.findIndex((c) => c.id === input.id) : -1;
      const existing = existingIndex >= 0 ? clubs[existingIndex] : undefined;

      const slugSource = cleanOptional(input.slug) ?? input.name;
      const slug = ensureUniqueSlug(
        slugSource,
        clubs.map((c) => c.slug),
        existing?.slug,
      );

      const socialsInput = input.socials ?? {};
      const record: Club = {
        id: existing?.id ?? input.id ?? makeId('club'),
        slug,
        name: input.name.trim(),
        category: input.category.trim(),
        tagline: cleanOptional(input.tagline),
        description: cleanOptional(input.description),
        logoUrl: cleanOptional(input.logoUrl),
        coverUrl: cleanOptional(input.coverUrl),
        socials: {
          instagram: cleanOptional(socialsInput.instagram),
          linkedin: cleanOptional(socialsInput.linkedin),
          website: cleanOptional(socialsInput.website),
          github: cleanOptional(socialsInput.github),
          x: cleanOptional(socialsInput.x),
          youtube: cleanOptional(socialsInput.youtube),
        },
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };

      const nextClubs =
        existingIndex >= 0
          ? clubs.map((c, i) => (i === existingIndex ? record : c))
          : [...clubs, record];

      saveClubs(nextClubs);
      return cloneClub(record);
    },

    async deleteClub(id: string): Promise<void> {
      const clubs = loadClubs();
      saveClubs(clubs.filter((club) => club.id !== id));

      const events = loadEvents();
      const updatedEvents = events.map((event) =>
        event.clubId === id ? { ...event, clubId: undefined } : event,
      );
      saveEvents(updatedEvents);
    },

    async uploadImage(file: File, _bucket: UploadBucket): Promise<string> {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Could not read selected image file.'));
          }
        };
        reader.onerror = () => reject(new Error('Failed to read selected image file.'));
        reader.readAsDataURL(file);
      });
    },

    async toggleInterest(eventId: string, deviceId: string): Promise<ToggleInterestResult> {
      const map = loadInterests();
      const currentList = Array.isArray(map[eventId]) ? map[eventId] : [];
      const exists = currentList.includes(deviceId);
      const nextList = exists
        ? currentList.filter((id) => id !== deviceId)
        : [...currentList, deviceId];
      map[eventId] = nextList;
      saveInterests(map);
      return {
        interested: !exists,
        count: nextList.length,
      };
    },

    async getInterestedEventIds(deviceId: string): Promise<string[]> {
      const map = loadInterests();
      const ids: string[] = [];
      for (const [eventId, devices] of Object.entries(map)) {
        if (Array.isArray(devices) && devices.includes(deviceId)) {
          ids.push(eventId);
        }
      }
      return ids;
    },

    async getInterestCounts(): Promise<Record<string, number>> {
      const map = loadInterests();
      const counts: Record<string, number> = {};
      for (const [eventId, devices] of Object.entries(map)) {
        counts[eventId] = Array.isArray(devices) ? devices.length : 0;
      }
      return counts;
    },
  };
}
