import { beforeEach, describe, expect, it } from 'vitest';
import {
  BOOKMARKS_STORAGE_KEY,
  isBookmarkedId,
  readBookmarkIds,
  toggleBookmarkId,
  writeBookmarkIds,
} from './bookmarks';

describe('bookmark helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('toggles IDs in and out cleanly', () => {
    const added = toggleBookmarkId([], 'event-1');
    expect(added).toEqual(['event-1']);
    expect(isBookmarkedId(added, 'event-1')).toBe(true);

    const removed = toggleBookmarkId(added, 'event-1');
    expect(removed).toEqual([]);
    expect(isBookmarkedId(removed, 'event-1')).toBe(false);
  });

  it('persists unique IDs to localStorage and reads them back', () => {
    writeBookmarkIds(['event-1', 'event-1', 'event-2']);
    expect(readBookmarkIds()).toEqual(['event-1', 'event-2']);
  });

  it('handles corrupted localStorage values without throwing', () => {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, '{not-json');
    expect(readBookmarkIds()).toEqual([]);
  });
});
