import { Redirect } from 'expo-router';

/** Legacy expenses tab route: the unified Activity tab replaced it. */
export default function LegacyExpensesRedirect() {
  return <Redirect href="/activity" />;
}
