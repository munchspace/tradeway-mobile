import { Tabs } from 'expo-router/js-tabs';

import { Icon, type IconName } from '@/components/ui';
import { colors, fonts } from '@/lib/theme';

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'pay', title: 'Pay', icon: 'arrow-up-right' },
  { name: 'convert', title: 'Convert', icon: 'repeat' },
  { name: 'cards', title: 'Cards', icon: 'credit-card' },
  { name: 'more', title: 'More', icon: 'more-horizontal' },
];

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.ink,
      tabBarInactiveTintColor: colors.inkSoft,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
    }}>
      {tabs.map(t => (
        <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title, tabBarIcon: ({ color }) => <Icon name={t.icon} size={22} color={String(color)} /> }} />
      ))}
    </Tabs>
  );
}
