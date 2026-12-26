import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Temporary development screen. Not the final welcome screen.
export default function Index() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <Text style={styles.title} accessibilityRole="header">
        SERVE
      </Text>
      <Text style={styles.tagline}>Translating Intent to Impact</Text>
      <Text style={styles.label}>Application Foundation</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 40,
    fontWeight: '700',
    color: '#000000',
  },
  tagline: {
    marginTop: 8,
    fontSize: 18,
    color: '#000000',
  },
  label: {
    marginTop: 24,
    fontSize: 14,
    color: '#000000',
  },
});
