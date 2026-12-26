import { theme } from '@serve/theme';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

export interface ScreenProps {
  children: ReactNode;
  /** Scrolls the content. Defaults to true. */
  scroll?: boolean;
  /** Adds the standard screen padding. Defaults to true. */
  padded?: boolean;
  /**
   * Which edges get safe-area padding. Defaults to all. Screens below a navigator header or above a
   * tab bar should leave those edges out.
   */
  edges?: readonly Edge[];
  /** Lifts content above the keyboard. Defaults to true. */
  keyboardAvoiding?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

const { colors, layout, spacing } = theme;
const ALL_EDGES: readonly Edge[] = ['top', 'right', 'bottom', 'left'];

/** Standard screen container: background, safe areas, optional scrolling and keyboard handling. */
export function Screen({
  children,
  scroll = true,
  padded = true,
  edges = ALL_EDGES,
  keyboardAvoiding = true,
  contentContainerStyle,
  testID,
}: ScreenProps) {
  const content = [styles.content, padded && styles.padded, contentContainerStyle];
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.grow, ...content]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.grow, ...content]}>{children}</View>
  );

  return (
    <SafeAreaView edges={edges} style={styles.root} testID={testID}>
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.root}
        >
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface.screen },
  grow: { flexGrow: 1 },
  content: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  padded: { padding: layout.screenPadding, gap: spacing.md },
});
