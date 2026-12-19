import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getRepository } from '../../data/repository';
import type { Club, EventItem } from '../../data/types';
import { getOrCreateDeviceId } from '../../lib/device';
import { DataContext, useSound, useToast } from './useAppContext';

export function DataProvider({ children }: { children: ReactNode }) {
  const repository = useMemo(() => getRepository(), []);
  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [interestedIds, setInterestedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { pushToast } = useToast();
  const { playToggle } = useSound();

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextEvents, nextClubs, nextInterested] = await Promise.all([
        repository.listEvents({ includeDrafts: false }),
        repository.listClubs(),
        repository.getInterestedEventIds(deviceId),
      ]);
      setEvents(nextEvents);
      setClubs(nextClubs);
      setInterestedIds(nextInterested);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load campus data right now.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [repository, deviceId]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [nextEvents, nextClubs, nextInterested] = await Promise.all([
          repository.listEvents({ includeDrafts: false }),
          repository.listClubs(),
          repository.getInterestedEventIds(deviceId),
        ]);
        if (!active) return;
        setEvents(nextEvents);
        setClubs(nextClubs);
        setInterestedIds(nextInterested);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load campus data right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [repository, deviceId]);

  const toggleInterest = useCallback(
    async (eventId: string) => {
      try {
        const result = await repository.toggleInterest(eventId, deviceId);
        setInterestedIds((prev) =>
          result.interested
            ? Array.from(new Set([...prev, eventId]))
            : prev.filter((id) => id !== eventId),
        );
        playToggle(result.interested);
        pushToast(
          result.interested ? 'Marked as interested.' : 'Removed from interested.',
          'success',
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Could not update your interest right now.';
        pushToast(message, 'error');
      }
    },
    [repository, deviceId, playToggle, pushToast],
  );

  const value = useMemo(
    () => ({
      repository,
      events,
      clubs,
      loading,
      error,
      refresh,
      interestedIds,
      toggleInterest,
    }),
    [repository, events, clubs, loading, error, refresh, interestedIds, toggleInterest],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
