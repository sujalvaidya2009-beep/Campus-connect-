import { createContext, useContext } from 'react';
import type { Club, DataRepository, EventItem } from '../../data/types';

export interface DataContextValue {
  repository: DataRepository;
  events: EventItem[];
  clubs: Club[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  interestedIds: string[];
  toggleInterest: (eventId: string) => Promise<void>;
}

export const DataContext = createContext<DataContextValue | null>(null);

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
}

export interface SoundContextValue {
  enabled: boolean;
  hasSavedPreference: boolean;
  toggleSound: () => void;
  enableSound: (persist?: boolean) => void;
  disableSound: (persist?: boolean) => void;
  playClick: () => void;
  playHover: () => void;
  playOpen: () => void;
  playToggle: (nextOn: boolean) => void;
}

export const SoundContext = createContext<SoundContextValue | null>(null);

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error('useSound must be used inside SoundProvider');
  }
  return ctx;
}

export interface BookmarksContextValue {
  bookmarkIds: string[];
  isBookmarked: (eventId: string) => boolean;
  toggleBookmark: (eventId: string, eventTitle?: string) => void;
}

export const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function useBookmarks(): BookmarksContextValue {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error('useBookmarks must be used inside BookmarksProvider');
  }
  return ctx;
}

export type ToastTone = 'default' | 'success' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface ToastContextValue {
  pushToast: (message: string, tone?: ToastTone) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
