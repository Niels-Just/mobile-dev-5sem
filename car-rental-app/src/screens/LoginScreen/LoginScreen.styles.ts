/* ___ LoginScreen styles _____________________________
    The CarBay mark, the big promise, the orange
    "Continue as guest" button, then a white card to
    log in or create an optional account, with an
    outlined button so the guest path stays first.
   ____________________________________________________*/

import { StyleSheet } from 'react-native';
import { colors, radius, shadows, spacing, typography } from '../../theme';

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },

  // Logo: orange rounded square with a car, and the name
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.xs,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4, color: colors.ink },

  header: { marginTop: 40, paddingHorizontal: spacing.xs },
  title: { ...typography.display },
  lead: { ...typography.body, fontSize: 17, lineHeight: 24, marginTop: spacing.md },

  // the main path: on as a guest
  guestButton: { marginTop: spacing.xxl },

  card: {
    marginTop: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: spacing.xs },
  cardText: { ...typography.body },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  error: { ...typography.body, color: colors.primaryText, fontWeight: '600' },

  // Log in / Create account: outlined, so the guest button stays the main one
  secondaryButton: {
    height: 52,
    marginTop: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryPressed: { backgroundColor: colors.divider },
  secondaryText: { fontSize: 17, fontWeight: '600', color: colors.ink },

  switchButton: { alignSelf: 'center', marginTop: spacing.lg, padding: spacing.sm },
  switchText: { fontSize: 16, fontWeight: '600', color: colors.primaryText },
});
