import { useRouter } from 'expo-router';
import { NavigationCard } from '@/components/NavigationCard';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

/** Destinations listed under More in the prototype. All are placeholders in this milestone. */
export const moreDestinations = [
  { title: 'My Profile', description: 'Your Servean identity', href: '/profile' },
  { title: 'My Claims', description: 'Declarations and attestations', href: '/coming-soon/claims' },
  {
    title: 'Credential Wallet',
    description: 'Issued credentials',
    href: '/coming-soon/credential-wallet',
  },
  {
    title: 'My Consents',
    description: 'Manage information sharing',
    href: '/coming-soon/consents',
  },
  {
    title: 'Community',
    description: 'Connect with fellow Serveans',
    href: '/coming-soon/community',
  },
  {
    title: 'Saved opportunities',
    description: 'Opportunities you saved',
    href: '/coming-soon/saved-opportunities',
  },
  { title: 'Settings & support', description: 'Preferences', href: '/coming-soon/settings' },
] as const;

export function MoreScreen() {
  const router = useRouter();
  return (
    <PlaceholderScreen title="More">
      {moreDestinations.map((destination) => (
        <NavigationCard
          key={destination.href}
          title={destination.title}
          description={destination.description}
          onPress={() => router.push(destination.href)}
          testID={`more-${destination.href.split('/').pop()}`}
        />
      ))}
    </PlaceholderScreen>
  );
}
