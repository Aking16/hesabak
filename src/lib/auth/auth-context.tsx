import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import type { TranslationKey } from '@/lib/i18n/types';

import { validateEmail, validatePassword, validateUsername } from './validation';

export type AuthUser = {
  id: string;
  username: string;
  email: string;
};

export type AuthResult = { ok: true } | { ok: false; error: TranslationKey };

type StoredUser = AuthUser & { password: string };

type AuthContextValue = {
  user: AuthUser | null;
  isSubmitting: boolean;
  signIn: (identifier: string, password: string) => Promise<AuthResult>;
  signUp: (input: { username: string; email: string; password: string }) => Promise<AuthResult>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const SIMULATED_LATENCY_MS = 600;

/**
 * Mock credential store. Everything lives in memory, so a reload signs the user
 * out. Replace the bodies of `signIn` / `signUp` with real API calls later.
 */
const users = new Map<string, StoredUser>();
let nextUserId = 1;

function seedDemoUser() {
  const demo: StoredUser = {
    id: 'user-1',
    username: 'demo',
    email: 'demo@hesabak.app',
    password: 'password123',
  };
  users.set(demo.email, demo);
  nextUserId = 2;
}

seedDemoUser();

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findUserByIdentifier(identifier: string) {
  const needle = identifier.trim().toLowerCase();
  for (const user of users.values()) {
    if (user.email === needle || user.username.toLowerCase() === needle) {
      return user;
    }
  }
  return undefined;
}

function findUserByEmail(email: string) {
  return users.get(email.trim().toLowerCase());
}

function toAuthUser({ password: _password, ...user }: StoredUser): AuthUser {
  return user;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signIn = useCallback(async (identifier: string, password: string): Promise<AuthResult> => {
    setIsSubmitting(true);
    try {
      await wait(SIMULATED_LATENCY_MS);
      const found = findUserByIdentifier(identifier);
      if (!found || found.password !== password) {
        return { ok: false, error: 'auth.error.invalidCredentials' };
      }
      setUser(toAuthUser(found));
      return { ok: true };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const signUp = useCallback(
    async (input: { username: string; email: string; password: string }): Promise<AuthResult> => {
      const username = input.username.trim();
      const email = input.email.trim().toLowerCase();

      const usernameError = validateUsername(username);
      if (usernameError) return { ok: false, error: usernameError };

      const emailError = validateEmail(email);
      if (emailError) return { ok: false, error: emailError };

      const passwordError = validatePassword(input.password);
      if (passwordError) return { ok: false, error: passwordError };

      setIsSubmitting(true);
      try {
        await wait(SIMULATED_LATENCY_MS);
        if (findUserByEmail(email)) {
          return { ok: false, error: 'auth.error.emailTaken' };
        }
        if (findUserByIdentifier(username)) {
          return { ok: false, error: 'auth.error.usernameTaken' };
        }

        const created: StoredUser = {
          id: `user-${nextUserId++}`,
          username,
          email,
          password: input.password,
        };
        users.set(email, created);
        setUser(toAuthUser(created));
        return { ok: true };
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isSubmitting, signIn, signUp, signOut }),
    [user, isSubmitting, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSession() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useSession must be used inside a <SessionProvider />');
  }
  return value;
}
