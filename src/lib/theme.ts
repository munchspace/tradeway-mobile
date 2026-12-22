/** Tradeway design tokens. Mirrors the "Tradeway" variables in the Figma file. */
export const colors = {
  background: '#F3EEE3',
  surface: '#FBF8F2',
  muted: '#E8E1D3',
  ink: '#111111',
  inkSoft: '#5E5A52',
  border: '#DCD4C4',
  cta: '#D9541E', // burnt orange: only the main action on a screen
  onInk: '#F3EEE3',
  positive: '#2F7A4B',
  danger: '#B3261E',
} as const;

export const fonts = {
  regular: 'InstrumentSans_400Regular',
  medium: 'InstrumentSans_500Medium',
  semibold: 'InstrumentSans_600SemiBold',
  bold: 'InstrumentSans_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;
export const radius = { sm: 10, md: 14, lg: 18, xl: 22, pill: 999 } as const;
