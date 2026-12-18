/* eslint-disable ts-patterns/no-magic-numbers -- design tokens: this file is where the app's named sizes live */
import type { TextStyle } from 'react-native';

/** KickThat look: Duolingo-style shapes and 3D edges, Finch green. */
export const colors = {
  green: '#18963D',
  greenEdge: '#168035',
  greenInk: '#12722E',
  greenLight: '#75D975',
  greenSoft: '#E2F5E2',

  white: '#FFFFFF',
  ink: '#4B4B4B',
  muted: '#777777',
  faint: '#AFAFAF',
  line: '#E5E5E5',
  snow: '#F7F7F7',

  streak: '#FF9600',
  streakInk: '#A85C00',
  streakSoft: '#FFF4E0',
  gold: '#FFC800',
  goldEdge: '#E5A400',
  blue: '#1CB0F6',
  blueInk: '#0B78B5',
  blueSoft: '#DDF4FF',
  blueEdge: '#84D8FF',
  urge: '#FF4B4B',
  urgeEdge: '#EA2B2B',
  urgeSoft: '#FFDFE0',

  night: '#1F2A24',
  scrim: 'rgba(31,42,36,0.5)',
} as const;

export const fonts = {
  display: 'Nunito-Black',
  heading: 'Nunito-ExtraBold',
  bold: 'Nunito-Bold',
  body: 'Nunito-SemiBold',
} as const;

export const fontFiles = {
  [fonts.display]: require('@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf'),
  [fonts.heading]: require('@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf'),
  [fonts.bold]: require('@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf'),
  [fonts.body]: require('@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf'),
};

export const type = {
  hero: { fontFamily: fonts.display, fontSize: 56, lineHeight: 60 },
  big: { fontFamily: fonts.display, fontSize: 36, lineHeight: 40 },
  title: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 32 },
  heading: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 26 },
  option: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20 },
  tiny: { fontFamily: fonts.body, fontSize: 13, lineHeight: 17 },
  button: { fontFamily: fonts.heading, fontSize: 15, lineHeight: 20, letterSpacing: 0.8, textTransform: 'uppercase' },
  label: { fontFamily: fonts.heading, fontSize: 13, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 } as const;

/** 12 for buttons and inputs, 16 for cards, full for chips and bars. */
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/** The 3D edge: a solid band under the shape. Pressed = the face moves down onto it. */
export const edge = { button: 4, card: 2, option: 4 } as const;

export const size = {
  hairline: 1,
  border: 2,
  button: 50,
  input: 50,
  option: 58,
  chip: 40,
  icon: 22,
  iconSmall: 16,
  iconLarge: 30,
  urge: 64,
  progress: 16,
  day: 36,
  pet: 132,
  petSmall: 72,
  check: 26,
  toggleWidth: 52,
  toggleHeight: 32,
  knob: 26,
  breath: 220,
  seal: 120,
  maxText: 1.4,
  maxWidth: 520,
} as const;

export const motion = {
  pressScale: 0.97,
  press: { mass: 0.4, damping: 18, stiffness: 320 },
  pop: { mass: 0.5, damping: 12, stiffness: 240 },
  fast: 160,
  base: 300,
  slow: 600,
  hold: 1600,
} as const;

export const alpha = { disabled: 0.5, soft: 0.8 } as const;

export const stackHeader = {
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.white },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.white },
};
