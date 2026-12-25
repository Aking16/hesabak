import { Redirect } from 'expo-router';

/** Legacy analysis tab route: the unified Activity tab replaced it. */
export default function LegacyAnalysisRedirect() {
  return <Redirect href="/activity" />;
}
