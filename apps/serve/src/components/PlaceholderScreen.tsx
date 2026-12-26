import { Badge, Card, Screen, Text } from '@serve/ui';
import type { ReactNode } from 'react';

export interface PlaceholderScreenProps {
  title: string;
  subtitle?: string;
  /** Extra content below the notice, for example a list of destinations. */
  children?: ReactNode;
}

/**
 * Placeholder for a destination that is planned but not built. It shows the prototype's title and
 * says plainly that the feature is not available yet. No data, no fake content.
 */
export function PlaceholderScreen({ title, subtitle, children }: PlaceholderScreenProps) {
  return (
    <Screen edges={['left', 'right']}>
      <Text variant="title">{title}</Text>
      {subtitle ? (
        <Text variant="caption" color="secondary">
          {subtitle}
        </Text>
      ) : null}
      <Card>
        <Badge label="Coming soon" tone="neutral" />
        <Text variant="body">This area will be available in a future release.</Text>
      </Card>
      {children}
    </Screen>
  );
}
