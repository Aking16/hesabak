/**
 * Seeded categories (`DATA_MODEL.md`, D39b). Stable ids are `<kind>:<slug>`;
 * their names are translation keys so they follow the live UI language, while
 * custom categories store literal `name` values.
 */

import type { TranslationKey } from '@/lib/i18n/types';

import type { CategoryColorKey, CategoryIconKey, CategoryKind } from './types';

export type SeededCategoryBlueprint = {
  slug: string;
  kind: CategoryKind;
  nameKey: TranslationKey;
  color: CategoryColorKey;
  icon: CategoryIconKey;
  sortOrder: number;
};

export const SEEDED_CATEGORY_BLUEPRINTS: readonly SeededCategoryBlueprint[] = [
  {
    slug: 'food',
    kind: 'expense',
    nameKey: 'categories.expense.food',
    color: 'chart-1',
    icon: 'food',
    sortOrder: 0,
  },
  {
    slug: 'transport',
    kind: 'expense',
    nameKey: 'categories.expense.transport',
    color: 'chart-2',
    icon: 'transport',
    sortOrder: 1,
  },
  {
    slug: 'housing',
    kind: 'expense',
    nameKey: 'categories.expense.housing',
    color: 'chart-3',
    icon: 'housing',
    sortOrder: 2,
  },
  {
    slug: 'bills',
    kind: 'expense',
    nameKey: 'categories.expense.bills',
    color: 'chart-4',
    icon: 'bills',
    sortOrder: 3,
  },
  {
    slug: 'shopping',
    kind: 'expense',
    nameKey: 'categories.expense.shopping',
    color: 'chart-5',
    icon: 'shopping',
    sortOrder: 4,
  },
  {
    slug: 'health',
    kind: 'expense',
    nameKey: 'categories.expense.health',
    color: 'chart-6',
    icon: 'health',
    sortOrder: 5,
  },
  {
    slug: 'education',
    kind: 'expense',
    nameKey: 'categories.expense.education',
    color: 'chart-1',
    icon: 'education',
    sortOrder: 6,
  },
  {
    slug: 'entertainment',
    kind: 'expense',
    nameKey: 'categories.expense.entertainment',
    color: 'chart-2',
    icon: 'entertainment',
    sortOrder: 7,
  },
  {
    slug: 'gifts',
    kind: 'expense',
    nameKey: 'categories.expense.gifts',
    color: 'chart-3',
    icon: 'gifts',
    sortOrder: 8,
  },
  {
    slug: 'other',
    kind: 'expense',
    nameKey: 'categories.expense.other',
    color: 'chart-4',
    icon: 'other',
    sortOrder: 9,
  },
  {
    slug: 'salary',
    kind: 'income',
    nameKey: 'categories.income.salary',
    color: 'chart-1',
    icon: 'salary',
    sortOrder: 0,
  },
  {
    slug: 'freelance',
    kind: 'income',
    nameKey: 'categories.income.freelance',
    color: 'chart-2',
    icon: 'freelance',
    sortOrder: 1,
  },
  {
    slug: 'business',
    kind: 'income',
    nameKey: 'categories.income.business',
    color: 'chart-3',
    icon: 'business',
    sortOrder: 2,
  },
  {
    slug: 'investment',
    kind: 'income',
    nameKey: 'categories.income.investment',
    color: 'chart-4',
    icon: 'investment',
    sortOrder: 3,
  },
  {
    slug: 'gift',
    kind: 'income',
    nameKey: 'categories.income.gift',
    color: 'chart-5',
    icon: 'gift',
    sortOrder: 4,
  },
  {
    slug: 'other',
    kind: 'income',
    nameKey: 'categories.income.other',
    color: 'chart-6',
    icon: 'other',
    sortOrder: 5,
  },
];

export function seededCategoryId(blueprint: SeededCategoryBlueprint): string {
  return `${blueprint.kind}:${blueprint.slug}`;
}
