import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, radius, space } from '@/lib/theme';

export type IconName = ComponentProps<typeof Feather>['name'];
export const Icon = ({ name, size = 22, color = colors.ink }: { name: IconName; size?: number; color?: string }) => <Feather name={name} size={size} color={color} />;

type Variant = 'title' | 'h2' | 'h3' | 'body' | 'label' | 'small' | 'amount' | 'amountLg' | 'mono';
const variants: Record<Variant, TextStyle> = {
  title: { fontFamily: fonts.semibold, fontSize: 26, lineHeight: 32, color: colors.ink },
  h2: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26, color: colors.ink },
  h3: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.ink },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.inkSoft },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.inkSoft },
  amount: { fontFamily: fonts.monoMedium, fontSize: 15, color: colors.ink, fontVariant: ['tabular-nums'] },
  amountLg: { fontFamily: fonts.monoMedium, fontSize: 32, color: colors.ink, fontVariant: ['tabular-nums'] },
  mono: { fontFamily: fonts.mono, fontSize: 14, color: colors.ink },
};

export function T({ v = 'body', style, children, numberOfLines }: { v?: Variant; style?: StyleProp<TextStyle>; children: ReactNode; numberOfLines?: number }) {
  return <Text style={[variants[v], style]} numberOfLines={numberOfLines} maxFontSizeMultiplier={1.4}>{children}</Text>;
}

export function Screen({ children, scroll = true, onRefresh, refreshing = false, footer, padded = true }: {
  children: ReactNode; scroll?: boolean; onRefresh?: () => void; refreshing?: boolean; footer?: ReactNode; padded?: boolean;
}) {
  const body = padded ? styles.padded : undefined;
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={[body, styles.gap]} keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.ink} /> : undefined}>
          {children}
        </ScrollView>
      ) : <View style={[body, styles.gap, { flex: 1 }]}>{children}</View>}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Header({ title, back = true, right }: { title: string; back?: boolean; right?: ReactNode }) {
  return (
    <View style={styles.row}>
      {back ? <Pressable hitSlop={12} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back"><Icon name="chevron-left" size={26} /></Pressable> : null}
      <T v={back ? 'h2' : 'title'} style={{ flex: 1 }}>{title}</T>
      {right}
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', loading, disabled, icon }: {
  label: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'ink'; loading?: boolean; disabled?: boolean; icon?: IconName;
}) {
  const bg = variant === 'primary' ? colors.cta : variant === 'ink' ? colors.ink : 'transparent';
  const fg = variant === 'secondary' ? colors.ink : colors.onInk;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        variant === 'secondary' && { borderWidth: 1.5, borderColor: colors.ink }]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon ? <Icon name={icon} size={18} color={fg} /> : null}
          <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Input({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="label">{label}</T>
      <TextInput placeholderTextColor={colors.inkSoft} style={styles.input} {...props} />
    </View>
  );
}

export function KV({ k, v, mono = true, color }: { k: string; v: string; mono?: boolean; color?: string }) {
  return (
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <T v="label" style={{ fontFamily: fonts.regular, fontSize: 14 }}>{k}</T>
      <T v={mono ? 'amount' : 'body'} style={[{ fontSize: 14, flexShrink: 1, textAlign: 'right' }, !mono && { fontFamily: fonts.medium }, color ? { color } : null]}>{v}</T>
    </View>
  );
}

export function Avatar({ text, size = 40, dark }: { text: string; size?: number; dark?: boolean }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: dark ? colors.ink : colors.muted, alignItems: 'center', justifyContent: 'center' }}>
      <T v="label" style={{ color: dark ? colors.onInk : colors.ink, fontFamily: fonts.semibold }}>{text}</T>
    </View>
  );
}

export function ListRow({ avatar, title, subtitle, right, onPress }: { avatar: string; title: string; subtitle?: string; right?: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.row, { paddingVertical: 12, opacity: pressed ? 0.6 : 1 }]}>
      <Avatar text={avatar} />
      <View style={{ flex: 1, gap: 2 }}>
        <T style={{ fontFamily: fonts.medium }} numberOfLines={1}>{title}</T>
        {subtitle ? <T v="small" numberOfLines={1}>{subtitle}</T> : null}
      </View>
      {right ? <T v="amount">{right}</T> : null}
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active ? { backgroundColor: colors.ink, borderColor: colors.ink } : null]}>
      <T v="label" style={{ color: active ? colors.onInk : colors.ink }}>{label}</T>
    </Pressable>
  );
}

export function Note({ children, tone = 'muted', icon = 'info' }: { children: ReactNode; tone?: 'muted' | 'error' | 'cta'; icon?: IconName }) {
  const bg = tone === 'cta' ? colors.cta : colors.muted;
  const fg = tone === 'cta' ? colors.onInk : tone === 'error' ? colors.danger : colors.inkSoft;
  return (
    <View style={[styles.row, { backgroundColor: bg, borderRadius: radius.md, padding: space.md, alignItems: 'flex-start' }]}>
      <Icon name={icon} size={16} color={fg} />
      <T v="small" style={{ color: fg, flex: 1 }}>{children}</T>
    </View>
  );
}

export function Loading() {
  return <View style={{ paddingVertical: 48 }}><ActivityIndicator color={colors.ink} /></View>;
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.muted }} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  padded: { paddingHorizontal: space.xxl, paddingTop: space.sm, paddingBottom: space.xxl },
  gap: { gap: space.lg },
  footer: { paddingHorizontal: space.xxl, paddingBottom: space.xxl, paddingTop: space.sm, gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  button: { height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  buttonText: { fontFamily: fonts.semibold, fontSize: 16 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 18, gap: space.md },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, fontFamily: fonts.regular, fontSize: 16, color: colors.ink },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
});
