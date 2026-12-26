import { Ionicons } from '@expo/vector-icons';
import { theme } from '@serve/theme';
import { Card, Text } from '@serve/ui';
import { StyleSheet, View } from 'react-native';

export interface NavigationCardProps {
  title: string;
  description?: string;
  onPress: () => void;
  testID?: string;
}

/**
 * A card that opens another screen. The right chevron (the prototype's "›") shows that it navigates.
 * The chevron is decorative and hidden from screen readers. The card itself is announced as a button.
 */
export function NavigationCard({ title, description, onPress, testID }: NavigationCardProps) {
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={description ? `${title}. ${description}` : title}
      testID={testID}
    >
      <View style={styles.row}>
        <View style={styles.text}>
          <Text variant="heading">{title}</Text>
          {description ? (
            <Text variant="caption" color="secondary">
              {description}
            </Text>
          ) : null}
        </View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons
            name="chevron-forward"
            size={theme.layout.iconSize}
            color={theme.colors.text.secondary}
            testID={testID ? `${testID}-chevron` : 'navigation-card-chevron'}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  text: { flex: 1, gap: theme.spacing.xs },
});
