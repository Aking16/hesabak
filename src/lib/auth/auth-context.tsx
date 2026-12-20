import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import type { AuthRepository } from './auth-repository';
import { authRepository } from './auth-repository.provider';
import type { AuthResult, AuthUser, SignInInput, SignUpInput } from './types';

export type { AuthResult, AuthUser, SignInInput, SignUpInput };

type AuthContextValue = {
  user: AuthUser | null;
  isSubmitting: boolean;
  signIn: (input: SignInInput) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signOut: () => void;
};

type SessionProviderProps = PropsWithChildren<{
  repository?: AuthRepository;
}>;

const AuthContext = createContext<AuthContextValue | null>(null);

export function SessionProvider({
  children,
  repository = authRepository,
}: SessionProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signIn = useCallback(
    async (input: SignInInput): Promise<AuthResult> => {
      setIsSubmitting(true);
      try {
        const result = await repository.signIn(input);
        if (result.ok) setUser(result.data);
        return result;
      } finally {
        setIsSubmitting(false);
      }
    },
    [repository]
  );

  const signUp = useCallback(
    async (input: SignUpInput): Promise<AuthResult> => {
      setIsSubmitting(true);
      try {
        const result = await repository.signUp(input);
        if (result.ok) setUser(result.data);
        return result;
      } finally {
        setIsSubmitting(false);
      }
    },
    [repository]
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
