import { theme } from '@serve/theme';
import { Badge, Button, Card, EmptyState, Screen, Text, TextField } from '@serve/ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BackButton } from '@/components/BackButton';
import { SampleDataNotice } from '@/components/SampleDataNotice';
import { searchSampleOpportunities } from '@/dev-fixtures/sample-opportunities';

/**
 * Guest "Explore opportunities" screen (prototype v0.2, "Discover opportunities / Explore before
 * registering"). It shows development fixtures only, with a visible notice. Real discovery is GitHub
 * issue #13. Nomination and eligibility are not implemented here.
 */
export function ExploreScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const results = searchSampleOpportunities(query);

  return (
    <Screen edges={['left', 'right', 'bottom']} testID="explore-screen">
      <BackButton />
      <Text variant="title">Discover opportunities</Text>
      <Text variant="caption" color="secondary">
        Explore before registering
      </Text>

      <SampleDataNotice />

      <TextField
        label="Search opportunities"
        placeholder="Search opportunities"
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />

      {results.length === 0 ? (
        <EmptyState title="No matching opportunities" description="Try a different search." />
      ) : (
        results.map((opportunity) => (
          <Card key={opportunity.id} testID={`opportunity-${opportunity.id}`}>
            <View style={styles.badges}>
              <Badge label={opportunity.cause} tone="neutral" />
              <Badge label="Sample" tone="attention" />
            </View>
            <Text variant="heading">{opportunity.title}</Text>
            <Text variant="caption" color="secondary">
              {opportunity.agency} · {opportunity.location}
            </Text>
            <Text>{opportunity.mode}</Text>
            <Text variant="caption" color="secondary">
              {opportunity.commitment}
            </Text>
            <Button
              label="View details"
              accessibilityLabel={`View details for ${opportunity.title}`}
              variant="secondary"
              onPress={() =>
                router.push({ pathname: '/explore/[id]', params: { id: opportunity.id } })
              }
            />
          </Card>
        ))
      )}

      <Button
        label="Become a Servean"
        variant="secondary"
        onPress={() => router.push('/sign-up')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
});
