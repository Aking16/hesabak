import { Redirect } from 'expo-router';

/** Legacy incomes tab route: the unified Activity tab replaced it. */
export default function LegacyIncomesRedirect() {
  return <Redirect href="/activity" />;
}
