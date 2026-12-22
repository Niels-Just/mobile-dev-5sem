/* ___ ActualBookingScreen ____________________________
    The last step before a booking. Place and dates
    come from the search and are only shown here, not
    typed again: in the user tests the chosen place
    and dates got lost on the way. Guests book too,
    with name, email and phone; their booking is saved
    under an account made behind the scenes, because
    the backend needs a user on every booking.
    Driver age is asked here, not in the search: it
    is personal, and the provider's minimum age only
    matters for the car being booked.
   ____________________________________________________*/

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Cake, ChevronLeft, Mail, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api, estimateTotal, rentalDays } from '../api';
import { OnlineStatusHeader } from '../components/OnlineStatusHeader';
import { PrimaryButton } from '../components/PrimaryButton/PrimaryButton';
import { TextField } from '../components/TextField/TextField';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';
import { originLabel } from '../utils/deviceLocation';
import { formatDay, parseDriverAge } from '../utils/searchInput';
import { styles } from './ActualBookingScreen.styles';

type Props = NativeStackScreenProps<RootStackParamList, 'ActualBooking'>;

const EMAIL = /^\S+@\S+\.\S+$/;

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function ActualBookingScreen({ navigation, route }: Props) {
  const { car } = route.params;
  const { user, bookAsGuest } = useAuth();
  const { period, sameLocation, dropoff } = useSearch();

  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [ageText, setAgeText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startDate = period.pickupDate;
  const endDate = period.returnDate;
  const days = rentalDays(startDate, endDate);
  const total = estimateTotal(car, startDate, endDate);
  const returnPlace = !sameLocation && dropoff ? originLabel(dropoff) : car.location;

  // Confirm stays disabled until every detail is there; the button counts what is left
  const age = parseDriverAge(ageText);
  const tooYoung = age !== null && car.minDriverAge !== undefined && age < car.minDriverAge;
  const missing = [
    !fullName.trim() && 'your name',
    !EMAIL.test(email.trim()) && 'a valid email',
    !phone.trim() && 'your phone',
    age === null && "the driver's age",
  ].filter((item): item is string => !!item);
  const canBook = missing.length === 0 && !tooYoung && !isSubmitting;
  // only once something is typed: an empty field is not an error yet
  const emailLooksWrong = email.trim() !== '' && !EMAIL.test(email.trim());

  async function handleConfirm() {
    if (!canBook) return;
    setError(null);
    setIsSubmitting(true);
    try {
      if (!user) await bookAsGuest(fullName, email);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your details.');
      setIsSubmitting(false);
      return;
    }
    try {
      const booking = await api.bookings.create({
        carId: car.id,
        startDate,
        endDate,
        fullName,
        phone,
      });
      navigation.replace('BookingConfirmation', { booking });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Booking failed.';
      // requirement: surface the failure, then drop the user back on Home
      Alert.alert('Booking failed', message, [
        { text: 'OK', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <OnlineStatusHeader />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.topRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Back"
            >
              <ChevronLeft size={20} color={colors.ink} />
            </Pressable>
            <Text style={styles.title}>Your booking</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{car.name}</Text>
            <Text style={styles.cardSubtitle}>{car.vendorName}</Text>
            <View style={styles.divider} />
            <Row label="Pick-up" value={car.location} />
            <Row label="Return" value={returnPlace} />
            <Row label="From" value={`${formatDay(startDate)}, ${period.pickupTime}`} />
            <Row label="To" value={`${formatDay(endDate)}, ${period.returnTime}`} />
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.rowLabel}>
                {days} {days === 1 ? 'day' : 'days'} × {car.pricePerDay} kr
              </Text>
              <Text style={styles.total}>{total} kr</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your details</Text>
            <Text style={styles.cardSubtitle}>
              {user
                ? 'Check that it is right, and you are ready to go.'
                : 'No account needed. Just tell us who is driving.'}
            </Text>
            <View style={styles.fields}>
              <TextField
                label="Full name"
                icon={<User size={20} color={colors.primary} />}
                value={fullName}
                onChangeText={setFullName}
                placeholder="As on your driving licence"
                autoCapitalize="words"
                textContentType="name"
              />
              <TextField
                label="Email"
                icon={<Mail size={20} color={colors.primary} />}
                value={email}
                onChangeText={setEmail}
                placeholder="For your receipt"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
              />
              {emailLooksWrong ? (
                <Text style={styles.fieldHint}>Check the email, for example name@example.com.</Text>
              ) : null}
              <TextField
                label="Phone"
                icon={<Phone size={20} color={colors.primary} />}
                value={phone}
                onChangeText={setPhone}
                placeholder="So the provider can reach you"
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
              />
              <TextField
                label={car.minDriverAge ? `Driver age · ${car.minDriverAge}+` : 'Driver age'}
                icon={<Cake size={20} color={colors.primary} />}
                value={ageText}
                onChangeText={setAgeText}
                placeholder="Age of the driver"
                keyboardType="number-pad"
                maxLength={2}
              />
              {tooYoung ? (
                <Text style={styles.fieldHint} accessibilityRole="alert">
                  {car.vendorName} rents this car to drivers aged {car.minDriverAge} or older.
                </Text>
              ) : null}
            </View>
            {error ? (
              <Text style={styles.error} accessibilityRole="alert">
                {error}
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <View style={styles.bar}>
          <View style={styles.barPrice}>
            <Text style={styles.barTotal}>{total} kr</Text>
            <Text style={styles.barCaption}>
              Total for {days} {days === 1 ? 'day' : 'days'}
            </Text>
          </View>
          <View style={styles.barButton}>
            <PrimaryButton
              title={
                isSubmitting
                  ? 'Booking…'
                  : missing.length
                    ? `${missing.length} ${missing.length === 1 ? 'detail' : 'details'} left`
                    : 'Confirm booking'
              }
              onPress={handleConfirm}
              disabled={!canBook}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
