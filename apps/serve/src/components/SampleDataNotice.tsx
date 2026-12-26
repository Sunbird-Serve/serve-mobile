import { Badge, Card, Text } from '@serve/ui';

/** Must be shown on every screen that displays development fixtures. */
export function SampleDataNotice() {
  return (
    <Card accessibilityRole="summary">
      <Badge label="Sample data" tone="attention" />
      <Text variant="caption" color="secondary">
        These opportunities are samples for design review. They are not real and are not available
        to join. Live opportunities will appear once SERVE integration is complete.
      </Text>
    </Card>
  );
}
