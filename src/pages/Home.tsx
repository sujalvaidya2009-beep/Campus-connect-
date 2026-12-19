import { useMemo } from 'react';
import { useData } from '../app/providers/useAppContext';
import { ClubsSection } from '../components/home/ClubsSection';
import { CommunitySection } from '../components/home/CommunitySection';
import { FeaturedEventSection } from '../components/home/FeaturedEventSection';
import { HeroSection } from '../components/home/HeroSection';
import { UpcomingEventsSection } from '../components/home/UpcomingEventsSection';

export default function HomePage({ heroReady }: { heroReady: boolean }) {
  const { events, clubs, loading } = useData();

  const featuredEvent = useMemo(
    () => events.find((event) => event.featured) ?? events[0] ?? null,
    [events],
  );

  return (
    <main id="main-content" tabIndex={-1}>
      <HeroSection startAnimation={heroReady} />
      <FeaturedEventSection event={featuredEvent} />
      <UpcomingEventsSection events={events} clubs={clubs} loading={loading} />
      <ClubsSection clubs={clubs} />
      <CommunitySection clubCount={clubs.length} publishedEventCount={events.length} />
    </main>
  );
}
