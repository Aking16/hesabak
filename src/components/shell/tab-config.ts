import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

import { icon, type AppIconName } from '@/components/ui/app-icon';
import type { TranslationKey } from '@/lib/i18n';

export type TabName = 'home' | 'expenses' | 'incomes' | 'analysis' | 'settings';

export type TabDefinition = {
  name: TabName;
  href: `/home` | `/expenses` | `/incomes` | `/analysis` | `/settings`;
  labelKey: TranslationKey;
  /** NativeTabs SF Symbol pair (iOS). */
  sf: { default: SFSymbol; selected: SFSymbol };
  /** NativeTabs Material Symbol pair (Android). */
  md: { default: AndroidSymbol; selected: AndroidSymbol };
  /** Cross-platform `AppIcon` pair for the custom web tab bar. */
  webIcon: AppIconName;
};

/**
 * Single source of truth for the five bottom tabs, their order, labels and
 * symbols (docs/specs/00-SCREEN-MAP.md, DESIGN_SYSTEM.md §3). Shared by the
 * native `NativeTabs` bar and the custom web tab bar.
 */
export const TAB_DEFINITIONS: readonly TabDefinition[] = [
  {
    name: 'home',
    href: '/home',
    labelKey: 'tabs.home',
    sf: { default: 'house', selected: 'house.fill' },
    md: { default: 'home', selected: 'home_filled' },
    webIcon: icon('house', 'home'),
  },
  {
    name: 'expenses',
    href: '/expenses',
    labelKey: 'tabs.expenses',
    sf: { default: 'arrow.up.right.circle', selected: 'arrow.up.right.circle.fill' },
    md: { default: 'north_east', selected: 'arrow_outward' },
    webIcon: icon('arrow.up.right.circle', 'north_east'),
  },
  {
    name: 'incomes',
    href: '/incomes',
    labelKey: 'tabs.incomes',
    sf: { default: 'arrow.down.left.circle', selected: 'arrow.down.left.circle.fill' },
    md: { default: 'south_west', selected: 'south_west' },
    webIcon: icon('arrow.down.left.circle', 'south_west'),
  },
  {
    name: 'analysis',
    href: '/analysis',
    labelKey: 'tabs.analysis',
    sf: { default: 'chart.bar', selected: 'chart.bar.fill' },
    md: { default: 'bar_chart', selected: 'bar_chart' },
    webIcon: icon('chart.bar', 'bar_chart'),
  },
  {
    name: 'settings',
    href: '/settings',
    labelKey: 'tabs.settings',
    sf: { default: 'gearshape', selected: 'gearshape.fill' },
    md: { default: 'settings', selected: 'settings' },
    webIcon: icon('gearshape', 'settings'),
  },
];
