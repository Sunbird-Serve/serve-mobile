import { useLocalSearchParams } from 'expo-router';
import { BackButton } from '@/components/BackButton';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { moreDestinations } from '@/features/shell/MoreScreen';

/** Placeholder for the destinations listed under More. Unknown names still get a safe screen. */
export default function ComingSoonRoute() {
  const { feature } = useLocalSearchParams<{ feature: string }>();
  const destination = moreDestinations.find((item) => item.href === `/coming-soon/${feature}`);

  return (
    <PlaceholderScreen
      title={destination?.title ?? 'Coming soon'}
      subtitle={destination?.description}
    >
      <BackButton />
    </PlaceholderScreen>
  );
}
