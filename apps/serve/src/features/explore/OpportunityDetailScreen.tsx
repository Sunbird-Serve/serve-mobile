import { Button, Card, EmptyState, Screen, Text } from '@serve/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BackButton } from '@/components/BackButton';
import { SampleDataNotice } from '@/components/SampleDataNotice';
import { findSampleOpportunity } from '@/dev-fixtures/sample-opportunities';

/**
 * Guest opportunity detail (prototype v0.2 "Guest opportunity"). Sample data only. The two actions
 * only open the sign-up and sign-in entry screens. Nomination is GitHub issue #14 and needs sign-in.
 */
export function OpportunityDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const opportunity = findSampleOpportunity(id);

  if (!opportunity) {
    return (
      <Screen edges={['left', 'right', 'bottom']} testID="opportunity-not-found">
        <BackButton />
        <EmptyState
          title="Opportunity not found"
          description="This sample opportunity does not exist."
          actionLabel="Explore opportunities"
          onAction={() => router.replace('/explore')}
        />
      </Screen>
    );
  }

  return (
    <Screen edges={['left', 'right', 'bottom']} testID="opportunity-detail-screen">
      <BackButton />
      <Text variant="title">{opportunity.title}</Text>
      <Text variant="caption" color="secondary">
        {opportunity.agency}
      </Text>

      <SampleDataNotice />

      <Card>
        <Text variant="heading">Commitment</Text>
        <Text>
          {opportunity.mode} · {opportunity.commitment}
        </Text>
      </Card>
      <Card>
        <Text variant="heading">Schedule</Text>
        <Text>{opportunity.schedule}</Text>
        <Text variant="caption" color="secondary">
          {opportunity.venue} · {opportunity.location}
        </Text>
      </Card>

      <Text variant="caption" color="secondary">
        This is a sample, so you cannot nominate for it. Nominating requires a SERVE account, and
        sign-in is not connected yet.
      </Text>
      <Button label="Register to nominate" onPress={() => router.push('/sign-up')} />
      <Button
        label="Sign in to nominate"
        variant="secondary"
        onPress={() => router.push('/sign-in')}
      />
    </Screen>
  );
}
