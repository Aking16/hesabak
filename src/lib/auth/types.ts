export type AuthUser = {
  id: string;
  username: string;
  email: string;
};

export type SignInInput = {
  identifier: string;
  password: string;
};

export type SignUpInput = {
  username: string;
  email: string;
  password: string;
};

export type AuthErrorCode =
  | 'identifier_required'
  | 'identifier_too_long'
  | 'username_required'
  | 'username_invalid'
  | 'email_required'
  | 'email_invalid'
  | 'email_too_long'
  | 'password_required'
  | 'password_too_short'
  | 'password_too_long'
  | 'invalid_credentials'
  | 'email_taken'
  | 'username_taken'
  | 'network_error'
  | 'unexpected';

export type AuthResult = { ok: true; data: AuthUser } | { ok: false; error: AuthErrorCode };
