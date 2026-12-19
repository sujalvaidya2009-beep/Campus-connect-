import { assetUrl } from '../lib/assetUrl';
import type { Club, EventItem } from './types';

// Static seed timestamp so seed data stays deterministic across reloads.
// Not displayed as an event date anywhere in the UI.
const SEED_TIMESTAMP = '2026-01-01T00:00:00.000Z';

// PLACEHOLDER: Initial seven clubs using the exact names specified in Section 6 & 15.
// Categories are provisional and editable in admin.
// logoUrl points to original dark-mode placeholder emblems under public/images/clubs/
// (replace with official club logos in /admin when available).
// Descriptions, covers, and social links remain intentionally empty.
export const SEED_CLUBS: readonly Club[] = [
  {
    id: 'club-gdg',
    slug: 'gdg',
    name: 'GDG',
    category: 'Technical', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/gdg.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'club-e-cell',
    slug: 'e-cell',
    name: 'E-Cell',
    category: 'Entrepreneurship', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/e-cell.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'club-cipher',
    slug: 'cipher',
    name: 'Cipher',
    category: 'Technical', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/cipher.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'club-mac-club',
    slug: 'mac-club',
    name: 'MAC Club',
    category: 'Technical', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/mac-club.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'club-mitaoe-aerospace',
    slug: 'mitaoe-aerospace',
    name: 'MITAOE Aerospace',
    category: 'Technical', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/mitaoe-aerospace.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'club-robotics-club',
    slug: 'robotics-club',
    name: 'Robotics Club',
    category: 'Technical', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/robotics-club.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'club-developers-student-club',
    slug: 'developers-student-club',
    name: 'Developers Student Club',
    category: 'Technical', // PLACEHOLDER: provisional category
    logoUrl: assetUrl('/images/clubs/developers-student-club.webp'), // PLACEHOLDER: generated emblem
    socials: {},
    createdAt: SEED_TIMESTAMP,
  },
];

// PLACEHOLDER: Single seed event with only its title filled in (Section 14 & 15).
// posterUrl points to an original constellation-themed placeholder banner under public/images/events/
// (replace with the official Nakshatra poster in /admin when available).
// Date, venue, summary, description, registrationUrl, and clubId remain intentionally omitted.
export const SEED_EVENTS: readonly EventItem[] = [
  {
    id: 'event-nakshatra',
    slug: 'nakshatra',
    title: 'Nakshatra',
    category: 'Other', // PLACEHOLDER: editable in admin
    posterUrl: assetUrl('/images/events/nakshatra.webp'), // PLACEHOLDER: generated banner
    featured: true,
    status: 'published',
    createdAt: SEED_TIMESTAMP,
  },
];
