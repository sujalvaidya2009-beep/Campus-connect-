import { beforeEach, describe, expect, it } from 'vitest';
import { createLocalAdapter } from './localAdapter';

describe('localAdapter CRUD', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates, updates, and deletes events with unique slugs', async () => {
    const repo = createLocalAdapter();

    const initial = await repo.listEvents();
    expect(initial).toHaveLength(1);
    expect(initial[0]?.title).toBe('Nakshatra');

    const created = await repo.upsertEvent({
      title: 'Nakshatra',
      category: 'Technical',
      featured: false,
      status: 'published',
    });
    expect(created.slug).toBe('nakshatra-2');

    const updated = await repo.upsertEvent({
      id: created.id,
      title: 'Nakshatra Tech Track',
      category: 'Technical',
      venue: 'Main Hall',
      featured: false,
      status: 'published',
    });
    expect(updated.id).toBe(created.id);
    expect(updated.venue).toBe('Main Hall');

    const afterUpdate = await repo.listEvents();
    expect(afterUpdate).toHaveLength(2);

    await repo.deleteEvent(created.id);
    const afterDelete = await repo.listEvents();
    expect(afterDelete).toHaveLength(1);
  });

  it('hides draft events unless includeDrafts is true', async () => {
    const repo = createLocalAdapter();
    await repo.upsertEvent({
      title: 'Secret Draft',
      category: 'Other',
      featured: false,
      status: 'draft',
    });

    const publicEvents = await repo.listEvents();
    expect(publicEvents.some((e) => e.title === 'Secret Draft')).toBe(false);

    const allEvents = await repo.listEvents({ includeDrafts: true });
    expect(allEvents.some((e) => e.title === 'Secret Draft')).toBe(true);
  });

  it('creates, updates, and deletes clubs and unlinks deleted clubs from events', async () => {
    const repo = createLocalAdapter();

    const initialClubs = await repo.listClubs();
    expect(initialClubs).toHaveLength(7);

    const createdClub = await repo.upsertClub({
      name: 'New Club',
      category: 'Technical',
      tagline: 'Demo tagline',
    });
    expect(createdClub.slug).toBe('new-club');

    const linkedEvent = await repo.upsertEvent({
      title: 'Club Kickoff',
      category: 'Technical',
      clubId: createdClub.id,
      featured: false,
      status: 'published',
    });

    const updatedClub = await repo.upsertClub({
      id: createdClub.id,
      name: 'New Club Updated',
      category: 'Cultural',
    });
    expect(updatedClub.category).toBe('Cultural');

    await repo.deleteClub(createdClub.id);
    const remainingClubs = await repo.listClubs();
    expect(remainingClubs).toHaveLength(7);

    const reloadedEvent = await repo.getEventBySlug(linkedEvent.slug);
    expect(reloadedEvent?.clubId).toBeUndefined();
  });

  it('toggles per-device interest cleanly', async () => {
    const repo = createLocalAdapter();
    const first = await repo.toggleInterest('event-nakshatra', 'device-1');
    expect(first.interested).toBe(true);
    expect(await repo.getInterestedEventIds('device-1')).toEqual(['event-nakshatra']);

    const second = await repo.toggleInterest('event-nakshatra', 'device-1');
    expect(second.interested).toBe(false);
    expect(await repo.getInterestedEventIds('device-1')).toEqual([]);
  });
});
