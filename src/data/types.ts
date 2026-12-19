export type Category =
  | 'Technical'
  | 'Cultural'
  | 'Sports'
  | 'Workshops'
  | 'Hackathons'
  | 'Competitions'
  | 'Other';

export const EVENT_CATEGORIES: readonly Category[] = [
  'Technical',
  'Cultural',
  'Sports',
  'Workshops',
  'Hackathons',
  'Competitions',
  'Other',
];

export interface ClubSocials {
  instagram?: string;
  linkedin?: string;
  website?: string;
  github?: string;
  x?: string;
  youtube?: string;
}

export interface Club {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline?: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  socials: ClubSocials;
  createdAt: string;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  category: Category;
  summary?: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  venue?: string;
  posterUrl?: string;
  registrationUrl?: string;
  clubId?: string;
  featured: boolean;
  status: 'draft' | 'published';
  createdAt: string;
}

export type EventTimeScope = 'upcoming' | 'past' | 'all';

export interface ListEventsOptions {
  includeDrafts?: boolean;
}

export interface UpsertEventInput {
  id?: string;
  slug?: string;
  title: string;
  category: Category;
  summary?: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  venue?: string;
  posterUrl?: string;
  registrationUrl?: string;
  clubId?: string;
  featured: boolean;
  status: 'draft' | 'published';
}

export interface UpsertClubInput {
  id?: string;
  slug?: string;
  name: string;
  category: string;
  tagline?: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  socials?: ClubSocials;
}

export interface ToggleInterestResult {
  interested: boolean;
  count?: number;
}

export type UploadBucket = 'posters' | 'club-assets';

export type UserRole = 'admin' | 'club_lead';

export interface UserProfile {
  id: string;
  role: UserRole;
  clubId?: string;
}

export interface DataRepository {
  readonly mode: 'local' | 'supabase';
  listEvents(options?: ListEventsOptions): Promise<EventItem[]>;
  getEventBySlug(slug: string, options?: ListEventsOptions): Promise<EventItem | null>;
  listClubs(): Promise<Club[]>;
  getClubBySlug(slug: string): Promise<Club | null>;
  upsertEvent(input: UpsertEventInput): Promise<EventItem>;
  deleteEvent(id: string): Promise<void>;
  upsertClub(input: UpsertClubInput): Promise<Club>;
  deleteClub(id: string): Promise<void>;
  uploadImage(file: File, bucket: UploadBucket): Promise<string>;
  toggleInterest(eventId: string, deviceId: string): Promise<ToggleInterestResult>;
  getInterestedEventIds(deviceId: string): Promise<string[]>;
  getInterestCounts(): Promise<Record<string, number>>;
}
