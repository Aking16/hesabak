import type { AuthRepository } from './auth-repository';
import { mockAuthRepository } from './mock/auth-repository.mock';

export function getAuthRepository(
  mode: string | undefined = process.env.EXPO_PUBLIC_API_MODE
): AuthRepository {
  if (mode === 'live') {
    throw new Error('Live auth repository is not implemented yet.');
  }
  return mockAuthRepository;
}

export const authRepository: AuthRepository = getAuthRepository();
