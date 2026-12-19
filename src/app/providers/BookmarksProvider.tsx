import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  isBookmarkedId,
  readBookmarkIds,
  toggleBookmarkId,
  writeBookmarkIds,
} from '../../lib/bookmarks';
import { BookmarksContext, useSound, useToast } from './useAppContext';

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [bookmarkIds, setBookmarkIds] = useState<string[]>(() => readBookmarkIds());
  const { pushToast } = useToast();
  const { playToggle } = useSound();

  const isBookmarked = useCallback(
    (eventId: string) => isBookmarkedId(bookmarkIds, eventId),
    [bookmarkIds],
  );

  const toggleBookmark = useCallback(
    (eventId: string, eventTitle?: string) => {
      setBookmarkIds((prev) => {
        const next = toggleBookmarkId(prev, eventId);
        writeBookmarkIds(next);
        const saved = next.includes(eventId);
        playToggle(saved);
        const label = eventTitle ? `"${eventTitle}"` : 'Event';
        pushToast(
          saved ? `${label} saved on this device.` : `${label} removed from saved events.`,
          'success',
        );
        return next;
      });
    },
    [playToggle, pushToast],
  );

  const value = useMemo(
    () => ({
      bookmarkIds,
      isBookmarked,
      toggleBookmark,
    }),
    [bookmarkIds, isBookmarked, toggleBookmark],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}
