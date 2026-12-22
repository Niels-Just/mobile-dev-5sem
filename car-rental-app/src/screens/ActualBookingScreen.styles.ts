/* ___ Booking and confirmation styles ________________
    Same look as the car page: grey page, white cards
    with a soft shadow, grey fields inside the white
    card like on Home, and the total with the orange
    button in a bar at the bottom.
   ____________________________________________________*/

import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing, typography } from '../theme';

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.xl, paddingTop: spacing.sm, gap: spacing.lg },

  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  title: { ...typography.display, fontSize: 26, lineHeight: 30 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  cardSubtitle: { ...typography.body, marginTop: -spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  rowLabel: { ...typography.body, color: colors.textSubtle },
  rowValue: { ...typography.value, fontSize: 15, flexShrink: 1, textAlign: 'right' },
  divider: { height: 1, backgroundColor: colors.divider },
  total: { fontSize: 18, fontWeight: '700', color: colors.ink },

  fields: { gap: spacing.sm },
  error: { ...typography.body, color: colors.primaryText, fontWeight: '600' },

  fieldHint: { ...typography.body, color: colors.primaryText, marginLeft: spacing.lg },

  // total and the button, pinned under the scrolling content
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingTop: 14,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  barPrice: { flex: 1 },
  barTotal: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4, color: colors.ink },
  barCaption: typography.caption,
  barButton: { flex: 1.3 },

  // confirmation
  success: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.xxl },
  successText: { ...typography.body, textAlign: 'center' },
  reference: { ...typography.value, fontSize: 15, letterSpacing: 1 },
});
