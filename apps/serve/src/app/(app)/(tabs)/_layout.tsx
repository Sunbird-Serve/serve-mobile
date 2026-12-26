import { Ionicons } from '@expo/vector-icons';
import { theme } from '@serve/theme';
import { Tabs } from 'expo-router';

type IconName = keyof typeof Ionicons.glyphMap;

/** Bottom tabs from the prototype's volunteer navigation: Home, Discover, Sessions, Deliver, More. */
const tabs: readonly { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'home', title: 'Home', icon: 'home-outline', iconActive: 'home' },
  { name: 'discover', title: 'Discover', icon: 'search-outline', iconActive: 'search' },
  { name: 'sessions', title: 'Sessions', icon: 'calendar-outline', iconActive: 'calendar' },
  { name: 'deliver', title: 'Deliver', icon: 'heart-outline', iconActive: 'heart' },
  { name: 'more', title: 'More', icon: 'menu-outline', iconActive: 'menu' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.text.brand,
        tabBarInactiveTintColor: theme.colors.text.secondary,
        tabBarLabelStyle: {
          fontSize: theme.typography.variants.tab.fontSize,
          lineHeight: theme.typography.variants.tab.lineHeight,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface.card,
          borderTopColor: theme.colors.border.default,
          borderTopWidth: theme.borderWidths.thin,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? tab.iconActive : tab.icon}
                size={theme.layout.iconSize}
                color={focused ? theme.colors.text.brand : theme.colors.text.secondary}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
