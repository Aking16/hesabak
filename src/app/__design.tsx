import { Redirect } from 'expo-router';

import { DesignGalleryScreen } from '@/features/design/screens/design-gallery-screen';

/**
 * Dev-only design gallery (DESIGN_SYSTEM.md §9). Not linked from the tab
 * shell; in production builds it redirects to Home.
 */
export default function DesignGalleryRoute() {
  if (!__DEV__) {
    return <Redirect href="/home" />;
  }

  return <DesignGalleryScreen />;
}
