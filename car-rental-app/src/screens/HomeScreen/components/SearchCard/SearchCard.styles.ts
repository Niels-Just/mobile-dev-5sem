/* ___ SearchCard styles ______________________________
    Styles for the search card. The card itself is
    white with a soft shadow; the rows inside use the
    grey background color like in the design.
   ____________________________________________________*/

import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing, typography } from '../../../../theme';

export const styles = StyleSheet.create({
  card: {
    marginTop: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 10,
    gap: spacing.sm,
    ...shadows.card,
  },

  // "+ Return somewhere else"
  link: { alignSelf: 'flex-start', paddingHorizontal: spacing.lg, paddingVertical: 2 },
  linkText: { fontSize: 16, fontWeight: '600', color: colors.primaryText },

  fieldError: { ...typography.caption, color: colors.primaryText, paddingHorizontal: spacing.lg },
});
