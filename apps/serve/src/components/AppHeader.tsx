import { Ionicons } from '@expo/vector-icons';
import { theme } from '@serve/theme';
import { IconButton, Logo } from '@serve/ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type AppHeaderMode = 'public' | 'signed-in';

export interface AppHeaderProps {
  mode: AppHeaderMode;
  /**
   * Optional strip shown directly below the status bar and above the logo row, for example the
   * development preview banner. It is placed inside the header, so the top safe-area inset is applied
   * exactly once and the strip never sits under the status bar.
   */
  banner?: ReactNode;
}

/**
 * App header from the prototype: the SERVE logo on the left. The signed-in header adds the three
 * actions Assistant, Notifications and Profile on the right.
 *
 * Safe areas: this header owns the top inset (and the left and right insets for its own content).
 * Screens rendered below it must leave out the top edge (`<Screen edges={['left', 'right', ...]}>`).
 */
export function AppHeader({ mode, banner }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const iconColor = theme.colors.text.brand;

  return (
    <View testID="app-header" style={[styles.container, { paddingTop: insets.top }]}>
      {banner}
      <View
        accessibilityRole="header"
        testID="app-header-row"
        style={[
          styles.row,
          {
            paddingLeft: insets.left + theme.spacing.lg,
            paddingRight: insets.right + theme.spacing.sm,
          },
        ]}
      >
        <Logo height={theme.layout.headerLogoHeight} testID="app-header-logo" />
        {mode === 'signed-in' ? (
          <View style={styles.actions}>
            <IconButton accessibilityLabel="Assistant" onPress={() => router.push('/assistant')}>
              <Ionicons name="sparkles-outline" size={theme.layout.iconSize} color={iconColor} />
            </IconButton>
            <IconButton
              accessibilityLabel="Notifications"
              onPress={() => router.push('/notifications')}
            >
              <Ionicons
                name="notifications-outline"
                size={theme.layout.iconSize}
                color={iconColor}
              />
            </IconButton>
            <IconButton accessibilityLabel="Profile" onPress={() => router.push('/profile')}>
              <Ionicons
                name="person-circle-outline"
                size={theme.layout.iconSize + 2}
                color={iconColor}
              />
            </IconButton>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: theme.colors.surface.screen },
  row: {
    minHeight: theme.layout.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: { flexDirection: 'row', alignItems: 'center' },
});
