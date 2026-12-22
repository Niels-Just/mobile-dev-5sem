import AsyncStorage from '@react-native-async-storage/async-storage';

import { pb } from '../client';
import { COLLECTIONS } from '../config';
import type { AuthApi, AuthUser } from '../contract';
import { ApiError, toApiError } from '../errors';
import type { UserRecord } from './records';

function toAuthUser(record: UserRecord): AuthUser {
  return {
    id: record.id,
    name: record.name ?? '',
    email: record.email ?? '',
  };
}

const GUEST_KEY = 'carbay.guest-account';

type SavedGuest = { email: string; password: string };

// ponytail: Math.random is not a secure random source, and the password sits in
// AsyncStorage, not SecureStore. It only guards a guest's own bookings; move
// to expo-crypto + expo-secure-store with NFR-4, or let the server take
// bookings without a user, and this goes.
function randomPassword(): string {
  return Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join('');
}

async function savedGuest(): Promise<SavedGuest | null> {
  const raw = await AsyncStorage.getItem(GUEST_KEY);
  return raw ? (JSON.parse(raw) as SavedGuest) : null;
}

/**
 * Real PocketBase auth. Unlike the car and booking queries this always runs
 * against the backend: the `users` collection works today.
 */
export const backendAuth: AuthApi = {
  async login(identity, password) {
    try {
      const { record } = await pb
        .collection(COLLECTIONS.users)
        .authWithPassword<UserRecord>(identity.trim(), password);
      return toAuthUser(record);
    } catch (cause) {
      // PocketBase answers 400 for both an unknown identity and a bad password,
      // so there is nothing more specific to tell the user than this
      const normalised = toApiError(cause, 'Could not log in.');
      if (normalised.kind === 'offline') throw normalised;
      throw new ApiError('unauthorized', 'Wrong email or password.', normalised.status, cause);
    }
  },

  async signUp(name, email, password) {
    try {
      await pb.collection(COLLECTIONS.users).create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        passwordConfirm: password,
      });
    } catch (cause) {
      const normalised = toApiError(cause, 'Could not create the account.');
      if (normalised.kind === 'offline') throw normalised;
      const fields = (cause as { response?: { data?: Record<string, unknown> } }).response?.data;
      throw new ApiError(
        'invalid',
        fields && 'password' in fields
          ? 'Use a password with at least 8 characters.'
          : fields && 'email' in fields
            ? 'Use a valid email that has no account yet.'
            : 'Check your name, email and password.',
        normalised.status,
        cause,
      );
    }
    return backendAuth.login(email.trim().toLowerCase(), password);
  },

  async guest(name, email) {
    const address = email.trim().toLowerCase();
    const saved = await savedGuest();
    if (saved?.email === address) return backendAuth.login(saved.email, saved.password);

    const password = randomPassword();
    try {
      await pb.collection(COLLECTIONS.users).create({
        name: name.trim(),
        email: address,
        password,
        passwordConfirm: password,
      });
    } catch (cause) {
      const normalised = toApiError(cause, 'Could not save your details.');
      if (normalised.kind === 'offline') throw normalised;
      const fields = (cause as { response?: { data?: Record<string, unknown> } }).response?.data;
      throw new ApiError(
        'invalid',
        fields && 'email' in fields
          ? 'Use a valid email. If this email already has a CarBay account, log in to book.'
          : 'Check your name and email.',
        normalised.status,
        cause,
      );
    }
    await AsyncStorage.setItem(GUEST_KEY, JSON.stringify({ email: address, password }));
    return backendAuth.login(address, password);
  },

  async restoreGuest() {
    const saved = await savedGuest();
    if (!saved) return null;
    try {
      return await backendAuth.login(saved.email, saved.password);
    } catch {
      // offline or gone: the guest just browses until the next booking
      return null;
    }
  },

  logout() {
    pb.authStore.clear();
  },

  currentUser() {
    const record = pb.authStore.record;
    return record ? toAuthUser(record as UserRecord) : null;
  },
};
