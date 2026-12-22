/* ___ LoginRequired component ________________________
    Shown in place of a tab screen for a guest: the
    tab's big title and a white card saying what an
    account would add here. An account is optional,
    so the card offers it and the login side by side,
    and says that booking works without one.
   ____________________________________________________*/

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserPlus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../navigation/types';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { OnlineStatusHeader } from './OnlineStatusHeader';
import { PrimaryButton } from './PrimaryButton/PrimaryButton';

type Props = { title: string; message: string; hint: string };

export function LoginRequired({ title, message, hint }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <OnlineStatusHeader />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <UserPlus size={22} color={colors.primaryText} />
          </View>
          <Text style={styles.message}>{message}</Text>
          <Text style={styles.hint}>{hint}</Text>
          <View style={styles.button}>
            <PrimaryButton
              title="Get my free account"
              onPress={() => navigation.navigate('Login', { signUp: true })}
            />
          </View>
          <Pressable
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            style={styles.login}
          >
            <Text style={styles.loginText}>Already have one? Log in</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  title: { ...typography.display, paddingHorizontal: spacing.xs },
  card: {
    marginTop: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: spacing.xxl,
    alignItems: 'flex-start',
    ...shadows.card,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { fontSize: 17, fontWeight: '600', color: colors.ink, marginTop: spacing.lg },
  hint: { ...typography.body, lineHeight: 22, marginTop: spacing.sm },
  button: { alignSelf: 'stretch', marginTop: spacing.xl },
  login: { alignSelf: 'center', marginTop: spacing.md, padding: spacing.sm },
  loginText: { fontSize: 16, fontWeight: '600', color: colors.primaryText },
});
