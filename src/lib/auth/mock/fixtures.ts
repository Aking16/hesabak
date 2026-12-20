import type { AuthUser } from '../types';

/**
 * Mock-only dev stub. The plaintext password exists solely for the in-memory
 * mock repository and must never be persisted, logged, or copied into a real
 * backend implementation.
 */
export type SeedAccount = AuthUser & { password: string };

export const DEMO_ACCOUNT: SeedAccount = {
  id: 'user-demo',
  username: 'demo',
  email: 'demo@hesabak.app',
  password: 'password123',
};

export const SEED_ACCOUNTS: readonly SeedAccount[] = [DEMO_ACCOUNT];
