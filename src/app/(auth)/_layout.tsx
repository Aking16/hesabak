import { Redirect } from 'expo-router';

export const unstable_settings = {
  anchor: 'login',
};

/**
 * Auth screens stay on disk for the future backend phase (D08) but are
 * unmounted in v1: any direct link or deep link into `(auth)` is redirected to
 * the tab shell, so no auth screen can be reached (spec 00, AC-1).
 */
export default function AuthLayout() {
  return <Redirect href="/home" />;
}
