import type { SupabaseClient } from '@supabase/supabase-js';
import { ensureUniqueSlug } from '../lib/slug';
import {
  EVENT_CATEGORIES,
  type Category,
  type Club,
  type ClubSocials,
  type DataRepository,
  type EventItem,
  type ListEventsOptions,
  type ToggleInterestResult,
  type UploadBucket,
  type UpsertClubInput,
  type UpsertEventInput,
} from './types';

export interface ClubRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  socials: Record<string, unknown> | null;
  created_at: string;
}

export interface EventRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string | null;
  description: string | null;
  start_at: string | null;
  end_at: string | null;
  venue: string | null;
  poster_url: string | null;
  registration_url: string | null;
  club_id: string | null;
  featured: boolean;
  status: string;
  created_at: string;
}

function asOptionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function toCategory(raw: string): Category {
  return (EVENT_CATEGORIES as readonly string[]).includes(raw) ? (raw as Category) : 'Other';
}

function mapSocials(raw: Record<string, unknown> | null): ClubSocials {
  if (!raw || typeof raw !== 'object') return {};
  return {
    instagram: asOptionalString(raw.instagram),
    linkedin: asOptionalString(raw.linkedin),
    website: asOptionalString(raw.website),
    github: asOptionalString(raw.github),
    x: asOptionalString(raw.x),
    youtube: asOptionalString(raw.youtube),
  };
}

export function mapClubRow(row: ClubRow): Club {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    tagline: asOptionalString(row.tagline),
    description: asOptionalString(row.description),
    logoUrl: asOptionalString(row.logo_url),
    coverUrl: asOptionalString(row.cover_url),
    socials: mapSocials(row.socials),
    createdAt: row.created_at,
  };
}

export function mapEventRow(row: EventRow): EventItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: toCategory(row.category),
    summary: asOptionalString(row.summary),
    description: asOptionalString(row.description),
    startAt: asOptionalString(row.start_at),
    endAt: asOptionalString(row.end_at),
    venue: asOptionalString(row.venue),
    posterUrl: asOptionalString(row.poster_url),
    registrationUrl: asOptionalString(row.registration_url),
    clubId: asOptionalString(row.club_id),
    featured: Boolean(row.featured),
    status: row.status === 'published' ? 'published' : 'draft',
    createdAt: row.created_at,
  };
}

function cleanNullable(value?: string): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

function cleanSocialPayload(socials?: ClubSocials): Record<string, string> {
  const result: Record<string, string> = {};
  if (!socials) return result;
  const keys: ReadonlyArray<keyof ClubSocials> = [
    'instagram',
    'linkedin',
    'website',
    'github',
    'x',
    'youtube',
  ];
  for (const key of keys) {
    const val = socials[key]?.trim();
    if (val) result[key] = val;
  }
  return result;
}

function formatSupabaseError(context: string, error: { message?: string } | null): Error {
  return new Error(error?.message ? `${context}: ${error.message}` : `${context} failed.`);
}

export function createSupabaseAdapter(client: SupabaseClient): DataRepository {
  return {
    mode: 'supabase',

    async listEvents(options?: ListEventsOptions): Promise<EventItem[]> {
      let query = client
        .from('events')
        .select(
          'id, slug, title, category, summary, description, start_at, end_at, venue, poster_url, registration_url, club_id, featured, status, created_at',
        )
        .order('created_at', { ascending: false });

      if (!options?.includeDrafts) {
        query = query.eq('status', 'published');
      }

      const { data, error } = await query;
      if (error) {
        throw formatSupabaseError('Unable to load events', error);
      }
      return ((data ?? []) as EventRow[]).map(mapEventRow);
    },

    async getEventBySlug(slug: string, options?: ListEventsOptions): Promise<EventItem | null> {
      let query = client
        .from('events')
        .select(
          'id, slug, title, category, summary, description, start_at, end_at, venue, poster_url, registration_url, club_id, featured, status, created_at',
        )
        .eq('slug', slug);

      if (!options?.includeDrafts) {
        query = query.eq('status', 'published');
      }

      const { data, error } = await query.maybeSingle();
      if (error) {
        throw formatSupabaseError('Unable to load event', error);
      }
      return data ? mapEventRow(data as EventRow) : null;
    },

    async listClubs(): Promise<Club[]> {
      const { data, error } = await client
        .from('clubs')
        .select(
          'id, slug, name, category, tagline, description, logo_url, cover_url, socials, created_at',
        )
        .order('name', { ascending: true });

      if (error) {
        throw formatSupabaseError('Unable to load clubs', error);
      }
      return ((data ?? []) as ClubRow[]).map(mapClubRow);
    },

    async getClubBySlug(slug: string): Promise<Club | null> {
      const { data, error } = await client
        .from('clubs')
        .select(
          'id, slug, name, category, tagline, description, logo_url, cover_url, socials, created_at',
        )
        .eq('slug', slug)
        .maybeSingle();

      if (error) {
        throw formatSupabaseError('Unable to load club', error);
      }
      return data ? mapClubRow(data as ClubRow) : null;
    },

    async upsertEvent(input: UpsertEventInput): Promise<EventItem> {
      const { data: existingRows, error: slugsError } = await client
        .from('events')
        .select('id, slug');

      if (slugsError) {
        throw formatSupabaseError('Unable to validate event slug', slugsError);
      }

      const rows = (existingRows ?? []) as Array<{ id: string; slug: string }>;
      const existing = input.id ? rows.find((row) => row.id === input.id) : undefined;
      const slugSource = cleanNullable(input.slug) ?? input.title;
      const slug = ensureUniqueSlug(
        slugSource,
        rows.map((row) => row.slug),
        existing?.slug,
      );

      const payload = {
        slug,
        title: input.title.trim(),
        category: input.category,
        summary: cleanNullable(input.summary),
        description: cleanNullable(input.description),
        start_at: cleanNullable(input.startAt),
        end_at: cleanNullable(input.endAt),
        venue: cleanNullable(input.venue),
        poster_url: cleanNullable(input.posterUrl),
        registration_url: cleanNullable(input.registrationUrl),
        club_id: cleanNullable(input.clubId),
        featured: Boolean(input.featured),
        status: input.status,
      };

      const { data, error } = input.id
        ? await client.from('events').update(payload).eq('id', input.id).select().single()
        : await client.from('events').insert(payload).select().single();

      if (error || !data) {
        throw formatSupabaseError('Unable to save event', error);
      }

      return mapEventRow(data as EventRow);
    },

    async deleteEvent(id: string): Promise<void> {
      const { error } = await client.from('events').delete().eq('id', id);
      if (error) {
        throw formatSupabaseError('Unable to delete event', error);
      }
    },

    async upsertClub(input: UpsertClubInput): Promise<Club> {
      const { data: existingRows, error: slugsError } = await client
        .from('clubs')
        .select('id, slug');

      if (slugsError) {
        throw formatSupabaseError('Unable to validate club slug', slugsError);
      }

      const rows = (existingRows ?? []) as Array<{ id: string; slug: string }>;
      const existing = input.id ? rows.find((row) => row.id === input.id) : undefined;
      const slugSource = cleanNullable(input.slug) ?? input.name;
      const slug = ensureUniqueSlug(
        slugSource,
        rows.map((row) => row.slug),
        existing?.slug,
      );

      const payload = {
        slug,
        name: input.name.trim(),
        category: input.category.trim(),
        tagline: cleanNullable(input.tagline),
        description: cleanNullable(input.description),
        logo_url: cleanNullable(input.logoUrl),
        cover_url: cleanNullable(input.coverUrl),
        socials: cleanSocialPayload(input.socials),
      };

      const { data, error } = input.id
        ? await client.from('clubs').update(payload).eq('id', input.id).select().single()
        : await client.from('clubs').insert(payload).select().single();

      if (error || !data) {
        throw formatSupabaseError('Unable to save club', error);
      }

      return mapClubRow(data as ClubRow);
    },

    async deleteClub(id: string): Promise<void> {
      const { error } = await client.from('clubs').delete().eq('id', id);
      if (error) {
        throw formatSupabaseError('Unable to delete club', error);
      }
    },

    async uploadImage(file: File, bucket: UploadBucket): Promise<string> {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
      const filePath = `${Date.now()}-${safeName}`;

      const { error: uploadError } = await client.storage.from(bucket).upload(filePath, file, {
        contentType: file.type || 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });

      if (uploadError) {
        throw formatSupabaseError('Unable to upload image', uploadError);
      }

      const { data } = client.storage.from(bucket).getPublicUrl(filePath);
      if (!data.publicUrl) {
        throw new Error('Image uploaded, but public URL could not be generated.');
      }
      return data.publicUrl;
    },

    async toggleInterest(eventId: string, deviceId: string): Promise<ToggleInterestResult> {
      const { data, error } = await client.rpc('toggle_interest', {
        p_event_id: eventId,
        p_device_id: deviceId,
      });

      if (error) {
        throw formatSupabaseError('Unable to update interest', error);
      }

      return { interested: Boolean(data) };
    },

    async getInterestedEventIds(deviceId: string): Promise<string[]> {
      const { data, error } = await client.rpc('get_interested_event_ids', {
        p_device_id: deviceId,
      });

      if (error) {
        console.warn('[CampusConnect] Could not load interested events:', error.message);
        return [];
      }

      if (!Array.isArray(data)) return [];
      return data.filter((id): id is string => typeof id === 'string');
    },

    async getInterestCounts(): Promise<Record<string, number>> {
      const { data, error } = await client.from('event_interests').select('event_id');
      if (error) {
        throw formatSupabaseError('Unable to load interest counts', error);
      }
      const counts: Record<string, number> = {};
      for (const row of (data ?? []) as Array<{ event_id: string }>) {
        counts[row.event_id] = (counts[row.event_id] ?? 0) + 1;
      }
      return counts;
    },
  };
}
