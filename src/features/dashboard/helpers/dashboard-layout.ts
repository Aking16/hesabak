import { Platform } from 'react-native';

import { BottomTabInset } from '@/constants/theme';

/** Shared dashboard band/scroll metrics so skeleton and loaded states match. */
export const DASHBOARD_CONTENT_GAP = 24;
export const DASHBOARD_CONTENT_TOP_PADDING = 16;
/** Extra scroll clearance so the last card clears the FAB with room to spare. */
export const DASHBOARD_FAB_SCROLL_CLEARANCE = 96;
const FAB_EDGE_GAP = 16;

/**
 * iOS hosts the dashboard under a translucent native tab bar that overlays the
 * scroll view, so the tab-bar height and bottom safe-area inset are added to
 * scroll clearance and FAB offset. Android NativeTabs already ends the scene
 * above the tab bar and system navigation inset, so only the in-scene clearance
 * and edge gap apply (adding them again floats the FAB into the content).
 */
function tabBarOverlaysContent(platform: string = Platform.OS): boolean {
  return platform === 'ios';
}

/** Bottom content padding: tab bar + safe-area inset + 96 on iOS, 96 on Android. */
export function getDashboardBottomScrollPadding(
  bottomInset: number,
  platform: string = Platform.OS
): number {
  return tabBarOverlaysContent(platform)
    ? BottomTabInset + bottomInset + DASHBOARD_FAB_SCROLL_CLEARANCE
    : DASHBOARD_FAB_SCROLL_CLEARANCE;
}

/** FAB offset above the content bottom edge: overlay formula on iOS, 16 on Android. */
export function getDashboardFabBottomOffset(
  bottomInset: number,
  platform: string = Platform.OS
): number {
  return tabBarOverlaysContent(platform)
    ? BottomTabInset + bottomInset + FAB_EDGE_GAP
    : FAB_EDGE_GAP;
}
