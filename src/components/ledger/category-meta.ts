import { icon, type AppIconName } from '@/components/ui/app-icon';
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
} from '@/lib/finance/schemas';
import type {
  Category,
  CategoryColorKey,
  CategoryIconKey,
} from '@/lib/finance/types';
import type { TranslationKey } from '@/lib/i18n';

export const CATEGORY_DEFAULT_COLOR: CategoryColorKey = 'chart-1';
export const CATEGORY_DEFAULT_ICON: CategoryIconKey = 'other';

export const CATEGORY_COLOR_OPTIONS: readonly CategoryColorKey[] =
  CATEGORY_COLORS;

export const CATEGORY_ICON_OPTIONS: readonly CategoryIconKey[] = CATEGORY_ICONS;

export const CATEGORY_ICON_NAMES: Record<CategoryIconKey, AppIconName> = {
  food: icon('fork.knife', 'restaurant'),
  transport: icon('car.fill', 'directions_car'),
  housing: icon('house.fill', 'home'),
  bills: icon('doc.text.fill', 'receipt_long'),
  shopping: icon('bag.fill', 'shopping_bag'),
  health: icon('cross.case.fill', 'medical_services'),
  education: icon('graduationcap.fill', 'school'),
  entertainment: icon('film.fill', 'movie'),
  gifts: icon('gift.fill', 'card_giftcard'),
  other: icon('ellipsis.circle.fill', 'more_horiz'),
  salary: icon('banknote.fill', 'payments'),
  freelance: icon('laptopcomputer', 'laptop'),
  business: icon('briefcase.fill', 'business'),
  investment: icon('chart.line.uptrend.xyaxis', 'trending_up'),
  gift: icon('gift.fill', 'redeem'),
  wallet: icon('wallet.pass.fill', 'account_balance_wallet'),
  home: icon('house.fill', 'home'),
  car: icon('car.fill', 'directions_car'),
  phone: icon('iphone', 'smartphone'),
  coffee: icon('cup.and.saucer.fill', 'local_cafe'),
  heart: icon('heart.fill', 'favorite'),
  book: icon('book.fill', 'menu_book'),
  game: icon('gamecontroller.fill', 'sports_esports'),
  star: icon('star.fill', 'star'),
};

export const CATEGORY_ICON_LABEL_KEYS: Record<CategoryIconKey, TranslationKey> = {
  food: 'categories.icon.food',
  transport: 'categories.icon.transport',
  housing: 'categories.icon.housing',
  bills: 'categories.icon.bills',
  shopping: 'categories.icon.shopping',
  health: 'categories.icon.health',
  education: 'categories.icon.education',
  entertainment: 'categories.icon.entertainment',
  gifts: 'categories.icon.gifts',
  other: 'categories.icon.other',
  salary: 'categories.icon.salary',
  freelance: 'categories.icon.freelance',
  business: 'categories.icon.business',
  investment: 'categories.icon.investment',
  gift: 'categories.icon.gift',
  wallet: 'categories.icon.wallet',
  home: 'categories.icon.home',
  car: 'categories.icon.car',
  phone: 'categories.icon.phone',
  coffee: 'categories.icon.coffee',
  heart: 'categories.icon.heart',
  book: 'categories.icon.book',
  game: 'categories.icon.game',
  star: 'categories.icon.star',
};

export const CATEGORY_COLOR_CLASSES: Record<CategoryColorKey, string> = {
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-5': 'bg-chart-5',
  'chart-6': 'bg-chart-6',
};

export const CATEGORY_COLOR_LABEL_KEYS: Record<CategoryColorKey, TranslationKey> = {
  'chart-1': 'categories.color.chart-1',
  'chart-2': 'categories.color.chart-2',
  'chart-3': 'categories.color.chart-3',
  'chart-4': 'categories.color.chart-4',
  'chart-5': 'categories.color.chart-5',
  'chart-6': 'categories.color.chart-6',
};

export function getCategoryIconName(value: string): AppIconName {
  return value in CATEGORY_ICON_NAMES
    ? CATEGORY_ICON_NAMES[value as CategoryIconKey]
    : CATEGORY_ICON_NAMES[CATEGORY_DEFAULT_ICON];
}

export function getCategoryColorClass(value: string): string {
  return value in CATEGORY_COLOR_CLASSES
    ? CATEGORY_COLOR_CLASSES[value as CategoryColorKey]
    : CATEGORY_COLOR_CLASSES[CATEGORY_DEFAULT_COLOR];
}

export function getCategoryDisplayName(
  category: Category,
  t: (key: TranslationKey) => string
): string {
  if (category.nameKey) {
    return t(category.nameKey as TranslationKey);
  }
  return category.name ?? '';
}

export function isSeededCategory(category: Category): boolean {
  return category.nameKey !== null;
}
