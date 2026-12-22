import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { api, type AuthUser } from '../api';

type AuthContextValue = {
  user: AuthUser | null;
  isGuest: boolean;
  /** Rejects with an ApiError whose message is displayable as-is. */
  login: (identity: string, password: string) => Promise<void>;
  /** Optional account, for booking history and saved details; rejects like `login`. */
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  /** Browse without logging in. Restores the guest who booked on this phone before, if any. */
  continueAsGuest: () => void;
  /** Logs a guest in under the account their booking is saved with; rejects with a displayable ApiError. */
  bookAsGuest: (name: string, email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // The API layer owns the token; this is the React-visible mirror of it. It
  // starts empty because the token store does not restore on a cold start.
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  const login = useCallback(async (identity: string, password: string) => {
    const authenticated = await api.auth.login(identity, password);
    setUser(authenticated);
    setIsGuest(false);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    setUser(await api.auth.signUp(name, email, password));
    setIsGuest(false);
  }, []);

  const logout = useCallback(() => {
    api.auth.logout();
    setUser(null);
    setIsGuest(false);
  }, []);

  const continueAsGuest = useCallback(() => {
    api.auth.logout();
    setUser(null);
    setIsGuest(true);
    // so a guest finds earlier bookings under My Rentals
    api.auth
      .restoreGuest()
      .then((restored) => restored && setUser(restored))
      .catch(() => undefined);
  }, []);

  const bookAsGuest = useCallback(async (name: string, email: string) => {
    setUser(await api.auth.guest(name, email));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isGuest, login, signUp, logout, continueAsGuest, bookAsGuest }),
    [user, isGuest, login, signUp, logout, continueAsGuest, bookAsGuest],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider');
  return context;
}
