/* ___ LoginScreen ____________________________________
    First screen on every cold start. Booking without
    an account is CarBay's main promise (user tests:
    testers expected to book as guests), so going on
    as a guest is the big orange button. Logging in,
    or creating an optional account that keeps the
    booking history and details, comes second. When a
    screen sends the user here (`redirectTo`), a login
    goes straight back to it.
   ____________________________________________________*/

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Car as CarIcon, Check, Lock, Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OnlineStatusHeader } from '../../components/OnlineStatusHeader';
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton';
import { TextField } from '../../components/TextField/TextField';
import { useAuth } from '../../context/AuthContext';
import type { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { styles } from './LoginScreen.styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const ACCOUNT_BENEFITS = [
  'Your details filled in for you',
  'Every trip in one place',
  'Free, and never needed to book',
];

export function LoginScreen({ navigation, route }: Props) {
  const { login, signUp, continueAsGuest } = useAuth();
  const redirectTo = route.params?.redirectTo;

  const [isSignUp, setIsSignUp] = useState(!!route.params?.signUp);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Send the user on: back to whatever they were gated out of, or to the tabs.
  // `replace` keeps Login out of the back stack either way.
  function proceed() {
    if (redirectTo) {
      navigation.replace(redirectTo.screen, redirectTo.params);
    } else {
      navigation.replace('MainTabs');
    }
  }

  async function handleSubmit() {
    setError(null);
    setIsSubmitting(true);
    try {
      if (isSignUp) await signUp(name, email, password);
      else await login(email, password);
      proceed();
    } catch (cause) {
      // stay on this screen and show why
      setError(cause instanceof Error ? cause.message : 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGuest() {
    continueAsGuest();
    navigation.replace('MainTabs');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <OnlineStatusHeader />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <CarIcon size={18} color={colors.surface} strokeWidth={2.2} />
            </View>
            <Text style={styles.brandName}>CarBay</Text>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>Rent a car in minutes.{'\n'}No account needed.</Text>
            <Text style={styles.lead}>
              Compare cars near you, see the full price up front and book as a guest. We only ask
              who is driving at the very end.
            </Text>
          </View>

          <View style={styles.guestButton}>
            <PrimaryButton
              title="Find a car – no account needed"
              onPress={handleGuest}
              disabled={isSubmitting}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {isSignUp ? 'Book faster next time' : 'Welcome back'}
            </Text>
            {isSignUp ? (
              <>
                <Text style={styles.cardText}>A free CarBay account gives you:</Text>
                {ACCOUNT_BENEFITS.map((benefit) => (
                  <View key={benefit} style={styles.benefit}>
                    <Check size={16} color={colors.primary} strokeWidth={2.6} />
                    <Text style={styles.cardText}>{benefit}</Text>
                  </View>
                ))}
                <TextField
                  label="Name"
                  icon={<User size={20} color={colors.primary} />}
                  value={name}
                  onChangeText={setName}
                  placeholder="Your full name"
                  autoCapitalize="words"
                  textContentType="name"
                />
              </>
            ) : null}
            <TextField
              label="Email"
              icon={<Mail size={20} color={colors.primary} />}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <TextField
              label="Password"
              icon={<Lock size={20} color={colors.primary} />}
              value={password}
              onChangeText={setPassword}
              placeholder={isSignUp ? 'At least 8 characters' : 'Password'}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              textContentType={isSignUp ? 'newPassword' : 'password'}
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
            />
            {error ? (
              <Text style={styles.error} accessibilityRole="alert">
                {error}
              </Text>
            ) : null}
            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}
            >
              <Text style={styles.secondaryText}>
                {isSubmitting ? 'One moment…' : isSignUp ? 'Create my free account' : 'Log in'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              setIsSignUp((v) => !v);
              setError(null);
            }}
            disabled={isSubmitting}
            accessibilityRole="button"
            style={styles.switchButton}
          >
            <Text style={styles.switchText}>
              {isSignUp
                ? 'I already have an account'
                : 'Booking often? Get a free account for faster bookings'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
