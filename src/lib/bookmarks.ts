import { safeLocalGet, safeLocalSet } from './storage';

export const BOOKMARKS_STORAGE_KEY = 'cc:bookmarks';

export function readBookmarkIds(): string[] {
  const raw = safeLocalGet(BOOKMARKS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0);
  } catch {
    return [];
  }
}

export function writeBookmarkIds(ids: string[]): void {
  const unique = Array.from(new Set(ids.filter((id) => id.length > 0)));
  safeLocalSet(BOOKMARKS_STORAGE_KEY, JSON.stringify(unique));
}

export function toggleBookmarkId(current: string[], eventId: string): string[] {
  if (!eventId) return current;
  return current.includes(eventId)
    ? current.filter((id) => id !== eventId)
    : [...current, eventId];
}

export function isBookmarkedId(current: string[], eventId: string): boolean {
  return current.includes(eventId);
}
