import { theme } from '@serve/theme';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

export interface DividerProps {
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Decorative hairline. Hidden from screen readers. */
export function Divider({ style, testID }: DividerProps) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      testID={testID}
      style={[styles.line, style]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    alignSelf: 'stretch',
    height: theme.borderWidths.thin,
    backgroundColor: theme.colors.border.default,
  },
});
