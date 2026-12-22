/* ___ Typography sheet _______________________________
    This file is were We declare Typographu, so that 
    we dont have to recreate text styles throughout the
    application.
   ____________________________________________________*/

import { Platform, TextStyle } from 'react-native';
import { colors } from './colors';

export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 35,
    fontWeight: '700',
    letterSpacing: -1,
    color: colors.ink,
  },
  value: { fontSize: 16, fontWeight: '600', color: colors.ink },
  itemTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  body: { fontSize: 16, color: colors.textBody },
  caption: { fontSize: 14, color: colors.textSubtle },
  section: { fontSize: 15, fontWeight: '600', color: colors.textSubtle },
} satisfies Record<string, TextStyle>;

/** For booking references, so they read character by character. */
export const monoFont = Platform.select({ ios: 'Menlo', default: 'monospace' });
