import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

import { icon, type AppIconName } from '@/components/ui/app-icon';
import type { TranslationKey } from '@/lib/i18n';

export type TabName = 'home' | 'activity' | 'budgets' | 'accounts';

export type TabDefinition = {
  name: TabName;
  href: `/home` | `/activity` | `/budgets` | `/accounts`;
  labelKey: TranslationKey;
  /** SF Symbol pair (iOS). */
  sf: { default: SFSymbol; selected: SFSymbol };
  /** Material Symbol pair (Android / web). */
  md: { default: AndroidSymbol; selected: AndroidSymbol };
  /** Cross-platform `AppIcon` pair for the custom tab bar. */
  webIcon: AppIconName;
};

/**
 * Single source of truth for the four bottom tabs, their mirrored order,
 * labels and symbols (docs/UI_UX_PLAN.md). The centered quick-log FAB sits
 * between the second and third tabs.
 */
export const TAB_DEFINITIONS: readonly TabDefinition[] = [
  {
    name: 'home',
    href: '/home',
    labelKey: 'tabs.overview',
    sf: { default: 'house', selected: 'house.fill' },
    md: { default: 'home', selected: 'home_filled' },
    webIcon: icon('house', 'home'),
  },
  {
    name: 'activity',
    href: '/activity',
    labelKey: 'tabs.activity',
    sf: { default: 'list.bullet.rectangle', selected: 'list.bullet.rectangle.fill' },
    md: { default: 'receipt_long', selected: 'receipt_long' },
    webIcon: icon('list.bullet.rectangle', 'receipt_long'),
  },
  {
    name: 'budgets',
    href: '/budgets',
    labelKey: 'tabs.budgets',
    sf: { default: 'chart.pie', selected: 'chart.pie.fill' },
    md: { default: 'pie_chart', selected: 'pie_chart' },
    webIcon: icon('chart.pie', 'pie_chart'),
  },
  {
    name: 'accounts',
    href: '/accounts',
    labelKey: 'tabs.accounts',
    sf: { default: 'wallet.pass', selected: 'wallet.pass.fill' },
    md: { default: 'account_balance_wallet', selected: 'account_balance_wallet' },
    webIcon: icon('wallet.pass', 'account_balance_wallet'),
  },
];
