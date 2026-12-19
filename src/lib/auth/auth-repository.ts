import type { AuthResult, SignInInput, SignUpInput } from './types';

export type AuthRepository = {
  signIn(input: SignInInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
};
