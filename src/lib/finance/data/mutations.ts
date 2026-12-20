/**
 * Pure ledger mutations. Each operation validates its untrusted input,
 * returns a new `LedgerData` snapshot (never mutating the previous one), and
 * returns a typed `FinanceErrorCode` on rejection. Storage and queueing live
 * in the repository layer.
 */

import { createId, type IdPrefix } from '@/lib/id';

import { SEEDED_CATEGORY_BLUEPRINTS, seededCategoryId } from '../seeds';
import {
  validateAccountInput,
  validateAccountUpdateInput,
  validateCategoryInput,
  validateCategoryUpdateInput,
  validateOnboardingInput,
  validateOpeningBalance,
  validateProfileName,
  validateSettingsPatch,
} from '../schemas';
import { fail, ok } from '../schemas/result';
import {
  countAccountTransactions,
  getActiveBoundJobs,
  getActiveBoundRecurringRules,
} from '../selectors';
import type {
  Account,
  AccountUpdateInput,
  Category,
  CategoryUpdateInput,
  FinanceResult,
  FontScale,
  ISODateTime,
  Ledger,
  LedgerData,
  OnboardingInput,
  Settings,
  ThemeMode,
  CurrencyDisplay,
} from '../types';

export type MutationContext = {
  now: ISODateTime;
  newId: (prefix: IdPrefix) => string;
};

export type OnboardingAppearanceDefaults = {
  theme: ThemeMode;
  fontScale: FontScale;
  currencyDisplay: CurrencyDisplay;
};

function withLedgerUpdated(data: LedgerData, now: ISODateTime): LedgerData {
  return { ...data, ledger: { ...data.ledger, updatedAt: now } };
}

function nextSortOrder(items: readonly { sortOrder: number }[]): number {
  let max = -1;
  for (const item of items) {
    if (item.sortOrder > max) max = item.sortOrder;
  }
  return max + 1;
}

export function createOnboardingLedger(
  rawInput: unknown,
  context: MutationContext,
  appearanceDefaults: OnboardingAppearanceDefaults | null = null
): FinanceResult<LedgerData> {
  const parsed = validateOnboardingInput(rawInput);
  if (!parsed.ok) return parsed;
  const input: OnboardingInput = parsed.data;
  const now = context.now;

  const account: Account = {
    id: context.newId('acct'),
    name: input.account.name,
    type: input.account.type,
    openingBalance: input.account.openingBalance,
    archived: false,
    sortOrder: 0,
    createdAt: now,
  };

  const categories: Category[] = SEEDED_CATEGORY_BLUEPRINTS.map((blueprint) => ({
    id: seededCategoryId(blueprint),
    kind: blueprint.kind,
    nameKey: blueprint.nameKey,
    name: null,
    color: blueprint.color,
    icon: blueprint.icon,
    archived: false,
    sortOrder: blueprint.sortOrder,
    createdAt: now,
  }));

  const ledger: Ledger = {
    schemaVersion: 1,
    profileName: input.profileName,
    calendar: input.calendar,
    currency: 'toman',
    onboardingComplete: true,
    createdAt: now,
    updatedAt: now,
  };

  const settings: Settings = {
    language: input.language,
    theme: appearanceDefaults?.theme ?? 'system',
    fontScale: appearanceDefaults?.fontScale ?? 'medium',
    currencyDisplay: appearanceDefaults?.currencyDisplay ?? 'toman',
    appLockEnabled: false,
    updatedAt: now,
  };

  return ok({
    ledger,
    settings,
    accounts: [account],
    categories,
    transactions: [],
    recurringRules: [],
    jobs: [],
    hourLogs: [],
    budgets: [],
  });
}

export function updateSettings(
  data: LedgerData,
  rawPatch: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateSettingsPatch(rawPatch);
  if (!parsed.ok) return parsed;

  const nextSettings: Settings = {
    ...data.settings,
    ...parsed.data,
    updatedAt: context.now,
  };
  return ok({
    ...withLedgerUpdated(data, context.now),
    settings: nextSettings,
  });
}

export function updateProfileName(
  data: LedgerData,
  rawName: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateProfileName(rawName);
  if (!parsed.ok) return parsed;

  return ok({
    ...data,
    ledger: {
      ...data.ledger,
      profileName: parsed.data,
      updatedAt: context.now,
    },
  });
}

export function saveAccount(
  data: LedgerData,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateAccountInput(rawInput);
  if (!parsed.ok) return parsed;

  const account: Account = {
    id: context.newId('acct'),
    name: parsed.data.name,
    type: parsed.data.type,
    openingBalance: parsed.data.openingBalance,
    archived: false,
    sortOrder: nextSortOrder(data.accounts),
    createdAt: context.now,
  };

  return ok({
    ...withLedgerUpdated(data, context.now),
    accounts: [...data.accounts, account],
  });
}

export function updateAccount(
  data: LedgerData,
  accountId: string,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');

  const parsed = validateAccountUpdateInput(rawInput);
  if (!parsed.ok) return parsed;
  const input: AccountUpdateInput = parsed.data;

  const accounts = data.accounts.map((item) =>
    item.id === accountId
      ? { ...item, name: input.name, type: input.type }
      : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), accounts });
}

export function archiveAccount(
  data: LedgerData,
  accountId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (account.archived) return ok(data);

  const activeCount = data.accounts.filter((item) => !item.archived).length;
  if (activeCount <= 1) return fail('last_active_account');

  const now = context.now;
  const boundRuleIds = new Set(
    getActiveBoundRecurringRules(data, accountId).map((rule) => rule.id)
  );
  const boundJobIds = new Set(
    getActiveBoundJobs(data, accountId).map((job) => job.id)
  );

  const accounts = data.accounts.map((item) =>
    item.id === accountId ? { ...item, archived: true } : item
  );
  const recurringRules = data.recurringRules.map((rule) =>
    boundRuleIds.has(rule.id) ? { ...rule, paused: true, updatedAt: now } : rule
  );
  const jobs = data.jobs.map((job) =>
    boundJobIds.has(job.id) ? { ...job, active: false, updatedAt: now } : job
  );

  return ok({
    ...withLedgerUpdated(data, now),
    accounts,
    recurringRules,
    jobs,
  });
}

export function unarchiveAccount(
  data: LedgerData,
  accountId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (!account.archived) return ok(data);

  const accounts = data.accounts.map((item) =>
    item.id === accountId ? { ...item, archived: false } : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), accounts });
}

export function deleteAccount(
  data: LedgerData,
  accountId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (countAccountTransactions(data, accountId) > 0) {
    return fail('account_has_transactions');
  }

  if (!account.archived) {
    const activeCount = data.accounts.filter((item) => !item.archived).length;
    if (activeCount <= 1) return fail('last_active_account');
  }

  const referencedByRule = data.recurringRules.some(
    (rule) => rule.accountId === accountId
  );
  const referencedByJob = data.jobs.some((job) => job.accountId === accountId);
  if (referencedByRule || referencedByJob) return fail('account_in_use');

  return ok({
    ...withLedgerUpdated(data, context.now),
    accounts: data.accounts.filter((item) => item.id !== accountId),
  });
}

export function updateOpeningBalance(
  data: LedgerData,
  accountId: string,
  rawAmount: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return fail('account_not_found');
  if (countAccountTransactions(data, accountId) > 0) {
    return fail('account_has_transactions');
  }

  const parsed = validateOpeningBalance(rawAmount);
  if (!parsed.ok) return parsed;

  const accounts = data.accounts.map((item) =>
    item.id === accountId
      ? { ...item, openingBalance: parsed.data }
      : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), accounts });
}

export function saveCategory(
  data: LedgerData,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const parsed = validateCategoryInput(rawInput);
  if (!parsed.ok) return parsed;

  const sameKind = data.categories.filter(
    (category) => category.kind === parsed.data.kind
  );
  const category: Category = {
    id: context.newId('cat'),
    kind: parsed.data.kind,
    nameKey: null,
    name: parsed.data.name,
    color: parsed.data.color,
    icon: parsed.data.icon,
    archived: false,
    sortOrder: nextSortOrder(sameKind),
    createdAt: context.now,
  };

  return ok({
    ...withLedgerUpdated(data, context.now),
    categories: [...data.categories, category],
  });
}

export function updateCategory(
  data: LedgerData,
  categoryId: string,
  rawInput: unknown,
  context: MutationContext
): FinanceResult<LedgerData> {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) return fail('category_not_found');
  if (category.nameKey !== null) return fail('category_seeded_readonly');

  const parsed = validateCategoryUpdateInput(rawInput);
  if (!parsed.ok) return parsed;
  const input: CategoryUpdateInput = parsed.data;

  const categories = data.categories.map((item) =>
    item.id === categoryId
      ? { ...item, name: input.name, color: input.color, icon: input.icon }
      : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), categories });
}

export function archiveCategory(
  data: LedgerData,
  categoryId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) return fail('category_not_found');
  if (category.archived) return ok(data);

  const categories = data.categories.map((item) =>
    item.id === categoryId ? { ...item, archived: true } : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), categories });
}

export function unarchiveCategory(
  data: LedgerData,
  categoryId: string,
  context: MutationContext
): FinanceResult<LedgerData> {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) return fail('category_not_found');
  if (!category.archived) return ok(data);

  const categories = data.categories.map((item) =>
    item.id === categoryId ? { ...item, archived: false } : item
  );
  return ok({ ...withLedgerUpdated(data, context.now), categories });
}

export function createMutationContext(
  now: ISODateTime,
  newId: (prefix: IdPrefix) => string = (prefix) => createId(prefix)
): MutationContext {
  return { now, newId };
}
