import { Redirect } from 'expo-router';

/** Phase 0: the app opens straight into the Home tab. */
export default function IndexRoute() {
  return <Redirect href="/home" />;
}
